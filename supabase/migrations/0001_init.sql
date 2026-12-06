-- PM portfolio v1: anonymous visitors may only INSERT, never read.
-- Scenarios are read back through one security-definer function, by exact id.

create table public.rice_scenarios (
  id uuid primary key default gen_random_uuid(),
  items jsonb not null
    check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 8),
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 120),
  message text not null check (char_length(message) between 10 and 2000),
  created_at timestamptz not null default now()
);

create table public.page_events (
  id bigint generated always as identity primary key,
  path text not null check (char_length(path) between 1 and 200 and path like '/%'),
  event text not null
    check (event in ('view', 'open_case_study', 'rice_save', 'contact_submit')),
  created_at timestamptz not null default now()
);

alter table public.rice_scenarios enable row level security;
alter table public.contact_messages enable row level security;
alter table public.page_events enable row level security;

-- Start from zero privileges, then grant insert only.
revoke all on public.rice_scenarios, public.contact_messages, public.page_events
  from anon, authenticated;
grant insert on public.rice_scenarios, public.contact_messages, public.page_events to anon;

create policy "anyone can save a scenario" on public.rice_scenarios
  for insert to anon with check (true);
create policy "anyone can send a message" on public.contact_messages
  for insert to anon with check (true);
create policy "anyone can record an event" on public.page_events
  for insert to anon with check (true);

-- The only read path for scenarios: by exact id (unguessable uuid), nothing listable.
create function public.get_rice_scenario(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select items from public.rice_scenarios where id = p_id
$$;

revoke all on function public.get_rice_scenario(uuid) from public;
grant execute on function public.get_rice_scenario(uuid) to anon;
