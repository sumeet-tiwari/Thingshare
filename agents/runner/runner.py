"""Minimal ThingShare agent runner (UNTESTED against live keys).

Claims one queued task for an active agent, calls Claude with the agent prompt plus
approved knowledge and the latest KPIs, then records the result, token usage and audit trail.
The runner never executes Level 3 actions: approval requests are only written to ops.approvals.

Env: SUPABASE_DB_URL (service-level Postgres URL), ANTHROPIC_API_KEY, AGENT_MODEL (optional)
Usage: python runner.py <agent_id>
"""
import json, os, sys, pathlib
import anthropic, psycopg
from psycopg.rows import dict_row

ROOT = pathlib.Path(__file__).resolve().parents[2]
MODEL = os.environ.get("AGENT_MODEL", "claude-sonnet-5-5")

def main(agent_id: str):
    with psycopg.connect(os.environ["SUPABASE_DB_URL"], row_factory=dict_row) as db:
        agent = db.execute("select * from ops.agents where id=%s", (agent_id,)).fetchone()
        if not agent or agent["status"] != "active" or not agent["prompt_path"]:
            return print(f"{agent_id}: not active or no prompt")
        spent = db.execute("select coalesce(sum(cost_cad),0) s from ops.agent_runs where agent_id=%s and started_at::date=current_date", (agent_id,)).fetchone()["s"]
        if spent >= agent["daily_budget_cad"]:
            return print(f"{agent_id}: daily budget reached")
        task = db.execute("select * from ops.claim_next_task(%s)", (agent_id,)).fetchone()
        db.commit()
        if not task or task["id"] is None:
            return print(f"{agent_id}: no runnable task")

        knowledge = db.execute("select key,title,body from ops.knowledge where status='approved'").fetchall()
        kpis = db.execute("select day,metric,value from ops.kpi_daily where day >= current_date - 14 order by day,metric").fetchall()
        context = json.dumps({"task": {k: str(task[k]) for k in ("id","objective","expected_deliverable","priority")},
                              "approved_knowledge": knowledge, "kpis": kpis}, default=str)
        system = (ROOT / agent["prompt_path"]).read_text()
        run = db.execute("insert into ops.agent_runs(task_id,agent_id,model) values (%s,%s,%s) returning id",
                         (task["id"], agent_id, MODEL)).fetchone()
        try:
            msg = anthropic.Anthropic().messages.create(model=MODEL, max_tokens=4000, system=system,
                                                        messages=[{"role": "user", "content": context}])
            text = msg.content[0].text
            out = json.loads(text)
            for a in out.get("approval_requests", []):
                db.execute("insert into ops.approvals(task_id,agent_id,action_type,summary,payload) values (%s,%s,%s,%s,%s)",
                           (task["id"], agent_id, a["action_type"], a["summary"], json.dumps(a.get("payload", {}))))
            status = "needs_approval" if out.get("approval_requests") else "done"
            db.execute("update ops.tasks set status=%s, completion_report=%s, completed_at=now() where id=%s",
                       (status, out.get("report", text), task["id"]))
            db.execute("update ops.agent_runs set input_tokens=%s, output_tokens=%s, outcome=%s, finished_at=now() where id=%s",
                       (msg.usage.input_tokens, msg.usage.output_tokens, status, run["id"]))
        except Exception as e:  # record failure, never retry silently
            db.execute("update ops.tasks set status='failed', error=%s, completed_at=now() where id=%s", (str(e)[:500], task["id"]))
            db.execute("update ops.agent_runs set outcome='failed', finished_at=now() where id=%s", (run["id"],))
        db.commit()

if __name__ == "__main__":
    main(sys.argv[1])
