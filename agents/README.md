# ThingShare agents (wave 1)

Status: schema and prompts only. Every agent is seeded `inactive`. Nothing runs on a schedule yet.

- `supabase/migrations/20261207_03_ops_schema.sql`: private `ops` schema (tasks, dependencies, approvals, messages, append-only audit log, run accounting, approved knowledge, KPI snapshots, reports). Not exposed through the public API; RLS on with no policies.
- `agents/prompts/`: system prompts for the CEO and Analytics agents.
- `agents/runner/runner.py`: minimal claim, run, record loop. Untested against live keys.

## Safety model
- Agents have autonomy 1 or 2 only (database check). There is no Level 3 credential: approvals are rows in `ops.approvals`; a human acts.
- Duplicate open tasks for the same agent and objective are rejected by a unique index.
- `ops.audit_log` cannot be updated or deleted, even by the service role.
- Daily per-agent budget is checked before each run.

## To go live (each step needs founder approval)
1. Apply the migration.
2. Create a dedicated database role or use the service connection string; store it and `ANTHROPIC_API_KEY` only in a secrets store (never in the repo or HTML).
3. Run `select ops.snapshot_kpis();` daily (pg_cron or a scheduled job).
4. Activate `analytics`, queue one task, run `python agents/runner/runner.py analytics`, review the result.
5. Then activate `ceo`.
