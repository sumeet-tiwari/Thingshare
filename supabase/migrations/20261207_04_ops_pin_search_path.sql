-- Pin search_path on ops trigger/claim functions (Supabase advisor: function_search_path_mutable).
-- Already applied to the live database on 2026-12-07.
alter function ops.audit_log_immutable()    set search_path = '';
alter function ops.audit_task_changes()     set search_path = '';
alter function ops.audit_approval_changes() set search_path = '';
alter function ops.claim_next_task(text)    set search_path = '';
