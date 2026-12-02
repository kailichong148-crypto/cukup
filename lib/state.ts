// Loads a user's data from Supabase and runs the Lifeline on it.
import type { SupabaseClient } from '@supabase/supabase-js'
import { computeLifeline, type LifelineInput, type LifelineResult } from './lifeline.js'
import { check } from './server.js'

export interface Profile {
  displayName: string | null
  balance: number
  dailyEssential: number
  emergencyBuffer: number
  nextIncomeDate: string
  nextIncomeAmount: number | null
  timezone: string
}

export interface EventRow {
  id: string
  title: string
  date: string
  budget: number
  paid: number
  status: 'planned' | 'cancelled' | 'done'
}

export interface ReceivableRow {
  id: string
  person: string
  kind: 'friend' | 'refund'
  amount: number
  received: number
  expectedDate: string
  note: string | null
  status: 'open' | 'settled'
}

export interface TransactionRow {
  id: string
  kind: 'expense' | 'income'
  amount: number
  category: string
  note: string | null
  occurredAt: string
}

export interface UserData {
  profile: Profile
  today: string
  events: EventRow[]
  receivables: ReceivableRow[]
  transactions: TransactionRow[]
}

const num = (v: unknown) => Number(v ?? 0)

/** Today's date (YYYY-MM-DD) in the user's timezone, not the server's. */
export function todayIn(timezone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(now)
}

/** Everything the app needs, or null if the user has not onboarded yet. */
export async function loadUserData(db: SupabaseClient): Promise<UserData | null> {
  const [p, e, r, t] = await Promise.all([
    db.from('profiles').select('*').maybeSingle(),
    db.from('events').select('*').eq('status', 'planned').order('date'),
    db.from('receivables').select('*').eq('status', 'open').order('expected_date'),
    db.from('transactions').select('*').order('occurred_at', { ascending: false }).limit(30),
  ])

  const row = check(p)
  if (!row) return null

  const profile: Profile = {
    displayName: row.display_name,
    balance: num(row.balance),
    dailyEssential: num(row.daily_essential),
    emergencyBuffer: num(row.emergency_buffer),
    nextIncomeDate: row.next_income_date,
    nextIncomeAmount: row.next_income_amount === null ? null : num(row.next_income_amount),
    timezone: row.timezone,
  }

  return {
    profile,
    today: todayIn(profile.timezone),
    events: (check(e) ?? []).map((x) => ({
      id: x.id, title: x.title, date: x.date, budget: num(x.budget), paid: num(x.paid), status: x.status,
    })),
    receivables: (check(r) ?? []).map((x) => ({
      id: x.id, person: x.person, kind: x.kind, amount: num(x.amount), received: num(x.received),
      expectedDate: x.expected_date, note: x.note, status: x.status,
    })),
    transactions: (check(t) ?? []).map((x) => ({
      id: x.id, kind: x.kind, amount: num(x.amount), category: x.category, note: x.note,
      occurredAt: x.occurred_at,
    })),
  }
}

export function lifelineFor(
  data: UserData,
  opts: { extraSpend?: number; receivablesOnTime?: boolean } = {},
): LifelineResult {
  const input: LifelineInput = {
    today: data.today,
    balance: data.profile.balance,
    dailyEssential: data.profile.dailyEssential,
    emergencyBuffer: data.profile.emergencyBuffer,
    nextIncomeDate: data.profile.nextIncomeDate,
    events: data.events.map((e) => ({ date: e.date, budget: e.budget, paid: e.paid })),
    receivables: data.receivables.map((r) => ({
      expectedDate: r.expectedDate, amount: r.amount, received: r.received,
    })),
    ...opts,
  }
  return computeLifeline(input)
}

/** Payload for GET /api/state (the Home screen). */
export async function buildState(db: SupabaseClient) {
  const data = await loadUserData(db)
  if (!data) return { onboarded: false as const }
  return { onboarded: true as const, ...data, lifeline: lifelineFor(data) }
}
