-- Patch 001: explicit table privileges.
-- New Supabase projects no longer auto-grant tables in `public` to the API roles,
-- so signed-in users got "permission denied". Grant the minimum each table needs.
-- Money-moving writes (balance, transactions, receivable amounts) stay function-only.

grant usage on schema public to authenticated;

-- profiles: read; edit non-money settings. Balance only via functions.
grant select on public.profiles to authenticated;
grant update (display_name, daily_essential, emergency_buffer, next_income_date,
              next_income_amount, timezone, updated_at)
  on public.profiles to authenticated;

-- transactions: read only. Add/delete via add_transaction / delete_transaction.
grant select on public.transactions to authenticated;

-- events: no balance impact, so full CRUD (still limited to own rows by RLS).
grant select, insert, update, delete on public.events to authenticated;

-- receivables: read + fix labels/dates. Create/settle via functions.
grant select on public.receivables to authenticated;
grant update (person, expected_date, note, updated_at) on public.receivables to authenticated;

-- pending_actions: the API creates proposals and marks them rejected/confirmed.
grant select, insert on public.pending_actions to authenticated;
grant update (status, result, resolved_at) on public.pending_actions to authenticated;
