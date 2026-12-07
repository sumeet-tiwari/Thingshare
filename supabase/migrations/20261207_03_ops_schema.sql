-- ThingShare AI operating layer: `ops` schema.
-- Private by design: not exposed through the public API, RLS on, no policies for anon/authenticated.
-- Only the service role (agent runner) and the database owner can touch it.
-- A dashboard will read it later through admin-checked functions (separate migration).

create schema if not exists ops;
revoke all on schema ops from public, anon, authenticated;
grant usage on schema ops to service_role;

-- ---------- agents ----------
create table ops.agents (
  id               text primary key,
  name             text not null,
  role             text not null,
  wave             int  not null default 1,
  autonomy_level   int  not null default 1 check (autonomy_level in (1,2)),  -- agents never get level 3
  status           text not null default 'inactive' check (status in ('inactive','active','paused')),
  prompt_path      text,
  daily_budget_cad numeric not null default 2,
  created_at       timestamptz not null default now()
);

-- ---------- tasks ----------
create table ops.tasks (
  id                   uuid primary key default gen_random_uuid(),
  seq                  bigint generated always as identity,
  parent_task_id       uuid references ops.tasks(id),
  objective            text not null,
  assigned_agent       text not null references ops.agents(id),
  priority             int  not null default 3 check (priority between 1 and 5),  -- 1 = highest
  expected_deliverable text,
  status               text not null default 'queued'
                       check (status in ('queued','running','needs_approval','done','failed','cancelled')),
  requested_by         text not null default 'founder',
  attempts             int  not null default 0,
  completion_report    text,
  error                text,
  objective_hash       text generated always as (md5(lower(btrim(objective)))) stored,
  created_at           timestamptz not null default now(),
  started_at           timestamptz,
  completed_at         timestamptz
);
-- no duplicate open work for the same agent and objective
create unique index tasks_no_duplicate_open
  on ops.tasks (assigned_agent, objective_hash)
  where status in ('queued','running','needs_approval');
create index tasks_claim_idx on ops.tasks (assigned_agent, priority, created_at) where status = 'queued';

create table ops.task_deps (
  task_id            uuid not null references ops.tasks(id) on delete cascade,
  depends_on_task_id uuid not null references ops.tasks(id) on delete cascade,
  primary key (task_id, depends_on_task_id),
  check (task_id <> depends_on_task_id)
);

-- ---------- approvals (Level 3 actions are only ever requested here, never executed by agents) ----------
create table ops.approvals (
  id           uuid primary key default gen_random_uuid(),
  task_id      uuid references ops.tasks(id),
  agent_id     text not null references ops.agents(id),
  action_type  text not null,      -- e.g. production_deploy, ad_spend, publish, external_email, migration, pricing
  summary      text not null,
  payload      jsonb not null default '{}'::jsonb,
  status       text not null default 'pending' check (status in ('pending','approved','rejected','expired')),
  requested_at timestamptz not null default now(),
  decided_at   timestamptz,
  decided_by   uuid references auth.users(id),
  decision_note text
);

-- ---------- messages (agents talk only through here, routed by the CEO) ----------
create table ops.messages (
  id         bigint generated always as identity primary key,
  from_agent text not null,
  to_agent   text not null,
  task_id    uuid references ops.tasks(id),
  body       text not null,
  created_at timestamptz not null default now()
);

-- ---------- audit log (append-only) ----------
create table ops.audit_log (
  id          bigint generated always as identity primary key,
  ts          timestamptz not null default now(),
  actor       text not null,
  action      text not null,
  target_type text,
  target_id   text,
  details     jsonb not null default '{}'::jsonb
);
create function ops.audit_log_immutable() returns trigger language plpgsql as $$
begin raise exception 'ops.audit_log is append-only'; end $$;
create trigger audit_log_no_update before update or delete on ops.audit_log
  for each row execute function ops.audit_log_immutable();

create function ops.audit_task_changes() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    insert into ops.audit_log(actor, action, target_type, target_id, details)
    values (new.requested_by, 'task_created', 'task', new.id::text,
            jsonb_build_object('agent', new.assigned_agent, 'objective', new.objective, 'priority', new.priority));
  elsif new.status is distinct from old.status then
    insert into ops.audit_log(actor, action, target_type, target_id, details)
    values (new.assigned_agent, 'task_status', 'task', new.id::text,
            jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  return new;
end $$;
create trigger tasks_audit after insert or update on ops.tasks
  for each row execute function ops.audit_task_changes();

create function ops.audit_approval_changes() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    insert into ops.audit_log(actor, action, target_type, target_id, details)
    values (new.agent_id, 'approval_requested', 'approval', new.id::text,
            jsonb_build_object('action_type', new.action_type, 'summary', new.summary));
  elsif new.status is distinct from old.status then
    insert into ops.audit_log(actor, action, target_type, target_id, details)
    values (coalesce(new.decided_by::text, 'unknown'), 'approval_' || new.status, 'approval', new.id::text,
            jsonb_build_object('action_type', new.action_type));
  end if;
  return new;
end $$;
create trigger approvals_audit after insert or update on ops.approvals
  for each row execute function ops.audit_approval_changes();

-- ---------- run accounting ----------
create table ops.agent_runs (
  id            uuid primary key default gen_random_uuid(),
  task_id       uuid references ops.tasks(id),
  agent_id      text not null references ops.agents(id),
  model         text,
  input_tokens  int,
  output_tokens int,
  cost_cad      numeric,
  outcome       text,
  started_at    timestamptz not null default now(),
  finished_at   timestamptz
);

-- ---------- knowledge (agents read only status = 'approved') ----------
create table ops.knowledge (
  id          uuid primary key default gen_random_uuid(),
  key         text not null,
  title       text not null,
  body        text not null,
  source      text,
  status      text not null default 'draft' check (status in ('draft','approved','retired')),
  version     int  not null default 1,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at  timestamptz not null default now()
);
create unique index knowledge_one_approved_per_key on ops.knowledge (key) where status = 'approved';

-- ---------- KPIs and reports ----------
create table ops.kpi_daily (
  day    date not null,
  metric text not null,
  value  numeric not null,
  primary key (day, metric)
);

create table ops.reports (
  id           uuid primary key default gen_random_uuid(),
  kind         text not null check (kind in ('daily','weekly','monthly','adhoc')),
  period_start date,
  period_end   date,
  body_md      text not null,
  created_by   text not null,
  created_at   timestamptz not null default now()
);

-- ---------- functions used by the runner ----------
-- Claim the next runnable task: agent is active, task is queued, all dependencies are done.
create function ops.claim_next_task(p_agent text) returns ops.tasks
language plpgsql as $$
declare t ops.tasks;
begin
  if not exists (select 1 from ops.agents where id = p_agent and status = 'active') then
    return null;
  end if;
  select * into t from ops.tasks k
   where k.assigned_agent = p_agent and k.status = 'queued'
     and not exists (select 1 from ops.task_deps d join ops.tasks dt on dt.id = d.depends_on_task_id
                     where d.task_id = k.id and dt.status <> 'done')
   order by k.priority, k.created_at
   for update skip locked limit 1;
  if not found then return null; end if;
  update ops.tasks set status = 'running', started_at = now(), attempts = attempts + 1
   where id = t.id returning * into t;
  return t;
end $$;

-- Daily KPI snapshot from real marketplace tables (aggregate counts only, no personal data).
create function ops.snapshot_kpis() returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into ops.kpi_daily(day, metric, value) values
    (current_date, 'users_total',        (select count(*) from auth.users)),
    (current_date, 'listings_total',     (select count(*) from public.listings)),
    (current_date, 'listings_new_7d',    (select count(*) from public.listings where created_at > now() - interval '7 days')),
    (current_date, 'owners_active',      (select count(distinct user_id) from public.listings)),
    (current_date, 'bookings_total',     (select count(*) from public.bookings)),
    (current_date, 'bookings_pending',   (select count(*) from public.bookings where status = 'pending')),
    (current_date, 'bookings_approved',  (select count(*) from public.bookings where status = 'approved')),
    (current_date, 'bookings_declined',  (select count(*) from public.bookings where status = 'declined'))
  on conflict (day, metric) do update set value = excluded.value;
end $$;

-- ---------- lock everything down ----------
alter table ops.agents      enable row level security;
alter table ops.tasks       enable row level security;
alter table ops.task_deps   enable row level security;
alter table ops.approvals   enable row level security;
alter table ops.messages    enable row level security;
alter table ops.audit_log   enable row level security;
alter table ops.agent_runs  enable row level security;
alter table ops.knowledge   enable row level security;
alter table ops.kpi_daily   enable row level security;
alter table ops.reports     enable row level security;
-- (no policies: anon and authenticated get nothing; service_role bypasses RLS)

grant select, insert, update, delete on all tables in schema ops to service_role;
grant usage, select on all sequences in schema ops to service_role;
-- audit_log is append-only for everyone, including service_role
revoke update, delete, truncate on ops.audit_log from service_role;
revoke all on function ops.claim_next_task(text) from public, anon, authenticated;
revoke all on function ops.snapshot_kpis() from public, anon, authenticated;
grant execute on function ops.claim_next_task(text), ops.snapshot_kpis() to service_role;

-- ---------- seed: wave 1 agents, all INACTIVE until the founder activates them ----------
insert into ops.agents (id, name, role, wave, autonomy_level, prompt_path, daily_budget_cad) values
 ('ceo',             'ThingShare CEO',        'Orchestrator: decomposes goals, assigns tasks, reports',      1, 2, 'agents/prompts/ceo.md',       3),
 ('analytics',       'Business Analytics',    'KPI tracking and funnel analysis from real data',             1, 1, 'agents/prompts/analytics.md', 1),
 ('web_dev',         'Web Development',       'Proposes fixes and features as pull requests',                1, 2, null,                          3),
 ('qa',              'QA and Automation',     'Critical-path tests and regression reports',                  1, 1, null,                          2),
 ('devops_security', 'DevOps and Security',   'RLS audits, secrets scans, uptime and backup checks',         1, 1, null,                          2);
