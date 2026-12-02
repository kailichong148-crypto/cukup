// Financial Lifeline — the money engine behind CukupAI.
// Pure functions only: no database, no AI. Every RM amount the user sees
// comes from here, so the LLM never does arithmetic.
//
// Amounts are RM at the boundary and integer sen (RM × 100) inside,
// so RM0.10 + RM0.20 is exactly RM0.30.

export interface LifelineEvent {
  date: string // YYYY-MM-DD
  budget: number // RM, total expected cost
  paid: number // RM, already paid (already gone from balance)
  cancelled?: boolean
}

export interface LifelineReceivable {
  expectedDate: string // YYYY-MM-DD
  amount: number // RM, total owed
  received: number // RM, already received (already in balance)
}

export interface LifelineInput {
  today: string // YYYY-MM-DD
  balance: number // RM, cash on hand right now
  dailyEssential: number // RM per day (food, transport…)
  emergencyBuffer: number // RM that should never be touched
  nextIncomeDate: string // YYYY-MM-DD, projection stops the day before
  events?: LifelineEvent[]
  receivables?: LifelineReceivable[]
  extraSpend?: number // RM, What-if: spend this today
  receivablesOnTime?: boolean // What-if: false = nobody pays back before income
}

export interface LifelineDay {
  date: string
  balance: number // RM at end of day
  outflow: number // RM
  inflow: number // RM
}

export interface LifelineResult {
  days: LifelineDay[]
  minBalance: number // lowest end-of-day balance in the period
  minDate: string | null
  safeToSpend: number // what can be spent today without dipping below the buffer
  riskDate: string | null // first day balance falls below the buffer
  shortfallDate: string | null // first day balance falls below zero
  daysCovered: number // full days covered before going negative
  daysUntilIncome: number
}

const toSen = (rm: number) => Math.round(rm * 100)
const toRm = (sen: number) => sen / 100

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string): number {
  const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)
  return Math.round(ms / 86_400_000)
}

export function computeLifeline(input: LifelineInput): LifelineResult {
  const {
    today,
    nextIncomeDate,
    events = [],
    receivables = [],
    extraSpend = 0,
    receivablesOnTime = true,
  } = input

  const daily = toSen(input.dailyEssential)
  const buffer = toSen(input.emergencyBuffer)
  // At least one day so "income is today / overdue" still yields a result.
  const span = Math.max(1, daysBetween(today, nextIncomeDate))

  // Bucket future money movements by date. Anything dated in the past
  // but still unpaid/unreceived lands on today.
  const out = new Map<string, number>()
  const inc = new Map<string, number>()
  const bump = (m: Map<string, number>, date: string, sen: number) => {
    const d = date < today ? today : date
    m.set(d, (m.get(d) ?? 0) + sen)
  }

  for (const e of events) {
    if (e.cancelled) continue
    const remaining = toSen(e.budget) - toSen(e.paid)
    if (remaining > 0) bump(out, e.date, remaining)
  }
  if (receivablesOnTime) {
    for (const r of receivables) {
      const remaining = toSen(r.amount) - toSen(r.received)
      if (remaining > 0) bump(inc, r.expectedDate, remaining)
    }
  }
  if (extraSpend > 0) bump(out, today, toSen(extraSpend))

  let bal = toSen(input.balance)
  let min = Infinity
  let minDate: string | null = null
  let riskDate: string | null = null
  let shortfallDate: string | null = null
  const days: LifelineDay[] = []

  for (let i = 0; i < span; i++) {
    const date = addDays(today, i)
    const o = daily + (out.get(date) ?? 0)
    const n = inc.get(date) ?? 0
    bal = bal - o + n
    days.push({ date, balance: toRm(bal), outflow: toRm(o), inflow: toRm(n) })

    if (bal < min) {
      min = bal
      minDate = date
    }
    if (riskDate === null && bal < buffer) riskDate = date
    if (shortfallDate === null && bal < 0) shortfallDate = date
  }

  return {
    days,
    minBalance: toRm(min),
    minDate,
    safeToSpend: toRm(Math.max(0, min - buffer)),
    riskDate,
    shortfallDate,
    daysCovered: shortfallDate === null ? span : daysBetween(today, shortfallDate),
    daysUntilIncome: span,
  }
}
