begin;

create table public.tasks (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    title text not null check (char_length(btrim(title)) between 1 and 100),
    description text not null default '' check (char_length(description) <= 300),
    due_date date,
    priority text not null default 'Medium'
        check (priority in ('Low', 'Medium', 'High')),
    status text not null default 'Pending'
        check (status in ('Pending', 'In Progress', 'Completed')),
    reminder_enabled boolean not null default false,
    created_at timestamptz not null default now(),
    check (not reminder_enabled or due_date is not null)
);

create index tasks_user_id_idx on public.tasks (user_id);

alter table public.tasks enable row level security;
revoke all on public.tasks from anon, authenticated;
grant select, insert, update, delete on public.tasks to authenticated;

create policy "Users can read their own tasks"
on public.tasks for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can add their own tasks"
on public.tasks for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own tasks"
on public.tasks for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own tasks"
on public.tasks for delete to authenticated
using ((select auth.uid()) = user_id);

commit;
