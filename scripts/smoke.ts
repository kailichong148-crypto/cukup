// End-to-end smoke test against the real Supabase project + local API.
// Usage: start `npm run dev`, then `npm run smoke` (or: node scripts/smoke.ts http://localhost:5173)
// Creates throwaway users named test+smoke-…@example.com (delete them before launch).
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

process.loadEnvFile('.env.local')
const BASE = process.argv[2] ?? 'http://localhost:5173'
const URL_ = process.env.VITE_SUPABASE_URL!
const KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!

const addDays = (n: number) => {
  const d = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date()) + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

async function newUser(tag: string) {
  const db = createClient(URL_, KEY, { auth: { persistSession: false } })
  const email = `test+smoke-${tag}-${Date.now()}@example.com`
  const { data, error } = await db.auth.signUp({ email, password: `Smoke-${crypto.randomUUID()}` })
  if (error) throw new Error(`signUp failed: ${error.message}`)
  if (!data.session) throw new Error('signUp returned no session — is "Confirm email" still ON?')
  return { db, email, token: data.session.access_token }
}

async function api(token: string | null, method: string, path: string, body?: unknown) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json()
  return { status: res.status, json }
}

let step = 0
const ok = (msg: string) => console.log(`✔ ${++step}. ${msg}`)

const a = await newUser('a')
ok(`signed up ${a.email}`)

let r = await api(null, 'GET', '/api/state')
assert.equal(r.status, 401)
ok('no token → 401')

r = await api(a.token, 'GET', '/api/state')
assert.equal(r.status, 200, JSON.stringify(r.json))
assert.equal(r.json.onboarded, false)
ok('new user → onboarded: false')

r = await api(a.token, 'POST', '/api/onboarding', { balance: -1, dailyEssential: 'x' })
assert.equal(r.status, 400)
ok('bad onboarding input → 400')

r = await api(a.token, 'POST', '/api/onboarding', {
  balance: 450, dailyEssential: 25, emergencyBuffer: 50, nextIncomeDate: addDays(14), displayName: 'Smoke A',
})
assert.equal(r.status, 200, JSON.stringify(r.json))
assert.equal(r.json.onboarded, true)
assert.equal(r.json.profile.balance, 450)
assert.equal(r.json.lifeline.safeToSpend, 50)
ok(`onboarding RM450, RM25/day, 14 days → safe to spend RM${r.json.lifeline.safeToSpend}`)

// Client cannot bump its own balance directly (only via functions).
const hack = await a.db.from('profiles').update({ balance: 999999 }).neq('user_id', '')
assert.ok(hack.error, 'direct balance update should be rejected')
ok('direct balance edit from browser is blocked')

// Receivable via SQL function (API route comes later): Ali owes RM80 in 3 days.
const rec = await a.db.rpc('create_receivable', {
  p_person: 'Ali', p_amount: 80, p_expected_date: addDays(3), p_record_expense: false,
})
assert.equal(rec.error, null, rec.error?.message)
r = await api(a.token, 'GET', '/api/state')
assert.equal(r.json.lifeline.safeToSpend, 130)
assert.equal(r.json.receivables.length, 1)
ok('Ali owes RM80 → safe to spend RM130')

r = await api(a.token, 'GET', '/api/lifeline?extra=100')
assert.equal(r.status, 200, JSON.stringify(r.json))
assert.deepEqual(r.json.safeToSpend, { before: 130, onTime: 30, late: 0 })
ok('What-if RM100 shoes → on time RM30, Ali late RM0')

const tx = await a.db.rpc('add_transaction', { p_kind: 'expense', p_amount: 8, p_category: 'food', p_note: 'lunch' })
assert.equal(tx.error, null, tx.error?.message)
r = await api(a.token, 'GET', '/api/state')
assert.equal(r.json.profile.balance, 442)
ok('RM8 lunch → balance RM442 (same DB transaction)')

const del = await a.db.rpc('delete_transaction', { p_id: tx.data.id })
assert.equal(del.error, null, del.error?.message)
r = await api(a.token, 'GET', '/api/state')
assert.equal(r.json.profile.balance, 450)
ok('delete lunch → balance back to RM450')

const settle = await a.db.rpc('settle_receivable', { p_id: rec.data.id, p_amount: 30 })
assert.equal(settle.error, null, settle.error?.message)
r = await api(a.token, 'GET', '/api/state')
assert.equal(r.json.profile.balance, 480)
assert.equal(r.json.receivables[0].received, 30)
ok('Ali pays back RM30 of RM80 → balance RM480, RM50 still owed')

const over = await a.db.rpc('settle_receivable', { p_id: rec.data.id, p_amount: 999 })
assert.equal(over.error?.message, 'invalid_amount')
ok('paying back more than owed → rejected')

// Row Level Security: user B sees nothing of user A.
const b = await newUser('b')
const peek = await b.db.from('receivables').select('*')
assert.deepEqual(peek.data, [])
r = await api(b.token, 'GET', '/api/state')
assert.equal(r.json.onboarded, false)
const steal = await b.db.rpc('settle_receivable', { p_id: rec.data.id })
assert.equal(steal.error?.message, 'not_found')
ok("user B cannot see or touch user A's data")

console.log(`\nAll ${step} checks passed.`)
