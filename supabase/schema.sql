-- CukupAI database schema.
-- Paste the whole file into Supabase → SQL Editor → Run. Safe to run once on a new project.
--
-- Rules:
--   * Every table is protected by RLS: a user only sees their own rows.
--   * Anything that changes the cash balance goes through a function below,
--     so the record and the balance are updated in ONE database transaction.

-- ── Tables ──────────────────────────────────────────────────────

create table public.profiles (
  user_id           uuid primary key references auth.users (id) on delete cascade,
  display_name      text,
  balance           numeric(12, 2) not null default 0,
  daily_essential   numeric(12, 2) not null default 0 check (daily_essential >= 0),
  emergency_buffer  numeric(12, 2) not null default 0 check (emergency_buffer >= 0),
  next_income_date  date not null,
  next_income_amount numeric(12, 2) check (next_income_amount >= 0),
  timezone          text not null default 'Asia/Kuala_Lumpur',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('expense', 'income')),
  amount      numeric(12, 2) not null check (amount > 0),
  category    text not null default 'other',
  note        text,
  occurred_at timestamptz not null default now(),
  created_at  timestamptz not null default now()
);
create index transactions_user_time on public.transactions (user_id, occurred_at desc);

create table public.events (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text not null,
  date       date not null,
  budget     numeric(12, 2) not null check (budget >= 0),
  paid       numeric(12, 2) not null default 0 check (paid >= 0),
  status     text not null default 'planned' check (status in ('planned', 'cancelled', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_user_date on public.events (user_id, date);

create table public.receivables (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  person        text not null,
  kind          text not null default 'friend' check (kind in ('friend', 'refund')),
  amount        numeric(12, 2) not null check (amount > 0),
  received      numeric(12, 2) not null default 0 check (received >= 0),
  expected_date date not null,
  note          text,
  status        text not null default 'open' check (status in ('open', 'settled')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (received <= amount)
);
create index receivables_user_status on public.receivables (user_id, status);

-- Milo's proposals. Nothing is written until the user confirms.
create table public.pending_actions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tool        text not null,
  payload     jsonb not null,
  status      text not null default 'pending'
              check (status in ('pending', 'confirming', 'confirmed', 'rejected', 'failed')),
  result      jsonb,
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);
create index pending_actions_user on public.pending_actions (user_id, created_at desc);

-- ── Row Level Security ─────────────────────────────────────────

alter table public.profiles        enable row level security;
alter table public.transactions    enable row level security;
alter table public.events          enable row level security;
alter table public.receivables     enable row level security;
alter table public.pending_actions enable row level security;

create policy "own rows" on public.profiles
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on public.transactions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on public.events
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on public.receivables
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows" on public.pending_actions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ── Table privileges ───────────────────────────────────────────
-- New Supabase projects don't auto-grant `public` tables to API roles, so grant
-- the minimum explicitly. Money-moving writes are only possible via the functions below.
revoke all on public.profiles, public.transactions, public.events,
  public.receivables, public.pending_actions from anon, authenticated;
grant usage on schema public to authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, daily_essential, emergency_buffer, next_income_date,
              next_income_amount, timezone, updated_at)
  on public.profiles to authenticated;
grant select on public.transactions to authenticated;
grant select, insert, update, delete on public.events to authenticated;
grant select on public.receivables to authenticated;
grant update (person, expected_date, note, updated_at) on public.receivables to authenticated;
grant select, insert on public.pending_actions to authenticated;
grant update (status, result, resolved_at) on public.pending_actions to authenticated;

-- ── Money functions (each runs as one transaction) ─────────────

-- Onboarding: create or update the profile, including the starting balance.
create function public.save_onboarding(
  p_balance numeric,
  p_daily_essential numeric,
  p_emergency_buffer numeric,
  p_next_income_date date,
  p_next_income_amount numeric default null,
  p_display_name text default null
) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  p public.profiles;
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated'; end if;

  insert into profiles (user_id, display_name, balance, daily_essential, emergency_buffer,
                        next_income_date, next_income_amount)
  values (uid, p_display_name, p_balance, p_daily_essential, p_emergency_buffer,
          p_next_income_date, p_next_income_amount)
  on conflict (user_id) do update
     set display_name       = coalesce(excluded.display_name, profiles.display_name),
         balance            = excluded.balance,
         daily_essential    = excluded.daily_essential,
         emergency_buffer   = excluded.emergency_buffer,
         next_income_date   = excluded.next_income_date,
         next_income_amount = excluded.next_income_amount,
         updated_at         = now()
  returning * into p;
  return p;
end $$;

-- Record income/expense and move the balance.
create function public.add_transaction(
  p_kind text,
  p_amount numeric,
  p_category text default 'other',
  p_note text default null,
  p_occurred_at timestamptz default now()
) returns public.transactions
language plpgsql security definer set search_path = public as $$
declare
  t public.transactions;
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated'; end if;

  update profiles
     set balance = balance + case when p_kind = 'income' then p_amount else -p_amount end,
         updated_at = now()
   where user_id = uid;
  if not found then raise exception 'profile_missing'; end if;

  insert into transactions (user_id, kind, amount, category, note, occurred_at)
  values (uid, p_kind, p_amount, coalesce(p_category, 'other'), p_note, coalesce(p_occurred_at, now()))
  returning * into t;
  return t;
end $$;

-- Delete a transaction and undo its effect on the balance.
create function public.delete_transaction(p_id uuid)
returns public.transactions
language plpgsql security definer set search_path = public as $$
declare
  t public.transactions;
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated'; end if;

  delete from transactions where id = p_id and user_id = uid returning * into t;
  if not found then raise exception 'not_found'; end if;

  update profiles
     set balance = balance - case when t.kind = 'income' then t.amount else -t.amount end,
         updated_at = now()
   where user_id = uid;
  return t;
end $$;

-- "I paid RM30 for Ali, he'll pay back Friday": expense + receivable together.
create function public.create_receivable(
  p_person text,
  p_amount numeric,
  p_expected_date date,
  p_kind text default 'friend',
  p_note text default null,
  p_record_expense boolean default true
) returns public.receivables
language plpgsql security definer set search_path = public as $$
declare
  r public.receivables;
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated'; end if;

  if p_record_expense then
    perform add_transaction('expense', p_amount, 'paid_for_others',
                            coalesce(p_note, 'Paid for ' || p_person));
  end if;

  insert into receivables (user_id, person, kind, amount, expected_date, note)
  values (uid, p_person, coalesce(p_kind, 'friend'), p_amount, p_expected_date, p_note)
  returning * into r;
  return r;
end $$;

-- Money came back (fully or partly): increase received + record income.
create function public.settle_receivable(p_id uuid, p_amount numeric default null)
returns public.receivables
language plpgsql security definer set search_path = public as $$
declare
  r public.receivables;
  uid uuid := auth.uid();
  pay numeric;
begin
  if uid is null then raise exception 'not_authenticated'; end if;

  select * into r from receivables where id = p_id and user_id = uid for update;
  if not found then raise exception 'not_found'; end if;
  if r.status = 'settled' then raise exception 'already_settled'; end if;

  pay := coalesce(p_amount, r.amount - r.received);
  if pay <= 0 or pay > r.amount - r.received then raise exception 'invalid_amount'; end if;

  perform add_transaction('income', pay, 'receivable', 'Received from ' || r.person);

  update receivables
     set received = received + pay,
         status = case when received + pay >= amount then 'settled' else 'open' end,
         updated_at = now()
   where id = p_id
  returning * into r;
  return r;
end $$;

-- Lock a pending Milo action so double-tapping "Confirm" only runs it once.
-- Returns the row if this call won the lock, nothing otherwise.
create function public.claim_action(p_id uuid)
returns setof public.pending_actions
language sql security definer set search_path = public as $$
  update pending_actions
     set status = 'confirming'
   where id = p_id and user_id = auth.uid() and status = 'pending'
  returning *;
$$;

-- Only signed-in users may call the money functions.
revoke execute on function public.save_onboarding, public.add_transaction, public.delete_transaction,
  public.create_receivable, public.settle_receivable, public.claim_action from public, anon;
grant execute on function public.save_onboarding, public.add_transaction, public.delete_transaction,
  public.create_receivable, public.settle_receivable, public.claim_action to authenticated;
