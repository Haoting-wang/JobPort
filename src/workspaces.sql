begin;
create table if not exists public.jobport_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  rev integer not null check (rev > 0),
  jobs jsonb not null default '[]'::jsonb check (jsonb_typeof(jobs) = 'array'),
  hidden jsonb not null default '[]'::jsonb check (jsonb_typeof(hidden) = 'array')
);
alter table public.jobport_workspaces enable row level security;
revoke all on table public.jobport_workspaces from public, anon, authenticated;
grant select,insert,update on public.jobport_workspaces to authenticated;
drop policy if exists jobport_owner on public.jobport_workspaces;
create policy jobport_owner on public.jobport_workspaces
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
commit;
