-- Run this once in Supabase: SQL Editor > New query > paste > Run

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  created_at timestamptz default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  due_date date,
  is_completed boolean not null default false,
  created_at timestamptz default now()
);

create table events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  start_at timestamptz not null,
  end_at timestamptz,
  is_important boolean not null default false,
  notes text
);

create table reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  remind_at timestamptz not null,
  is_completed boolean not null default false
);

create table bucket_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  target_date date,
  is_completed boolean not null default false
);

-- Security: each user can only see and change their own rows
alter table profiles enable row level security;
alter table tasks enable row level security;
alter table events enable row level security;
alter table reminders enable row level security;
alter table bucket_items enable row level security;

create policy "own profile" on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own tasks" on tasks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own events" on events for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own reminders" on reminders for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own bucket items" on bucket_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Permissions: let logged-in users reach the tables (RLS above limits them to their own rows)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete
  on public.tasks, public.events, public.reminders, public.bucket_items, public.profiles
  to authenticated;
