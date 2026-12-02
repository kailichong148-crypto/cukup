import { test } from 'node:test'
import assert from 'node:assert/strict'
import { computeLifeline, type LifelineInput } from './lifeline.ts'

// Demo scenario: RM450, RM25/day, income in 14 days, RM50 buffer.
const base: LifelineInput = {
  today: '2026-12-02',
  balance: 450,
  dailyEssential: 25,
  emergencyBuffer: 50,
  nextIncomeDate: '2026-12-16',
}

test('plain projection: lowest point is the day before income', () => {
  const r = computeLifeline(base)
  assert.equal(r.days.length, 14)
  assert.equal(r.daysUntilIncome, 14)
  assert.equal(r.minBalance, 100)
  assert.equal(r.minDate, '2026-12-15')
  assert.equal(r.safeToSpend, 50)
  assert.equal(r.riskDate, null)
  assert.equal(r.shortfallDate, null)
  assert.equal(r.daysCovered, 14)
})

test('receivable counts only if paid on time (What-if toggle)', () => {
  const input = { ...base, receivables: [{ expectedDate: '2026-12-05', amount: 80, received: 0 }] }
  assert.equal(computeLifeline(input).safeToSpend, 130)
  assert.equal(computeLifeline({ ...input, receivablesOnTime: false }).safeToSpend, 50)
})

test('money arriving later does not rescue an earlier dip', () => {
  const r = computeLifeline({
    ...base,
    dailyEssential: 0,
    emergencyBuffer: 0,
    events: [{ date: '2026-12-03', budget: 300, paid: 0 }],
    receivables: [{ expectedDate: '2026-12-10', amount: 200, received: 0 }],
  })
  assert.equal(r.minBalance, 150)
  assert.equal(r.minDate, '2026-12-03')
  assert.equal(r.safeToSpend, 150)
})

test('events reserve only the unpaid part; cancelled events are ignored', () => {
  const r = computeLifeline({
    ...base,
    events: [
      { date: '2026-12-07', budget: 150, paid: 50 },
      { date: '2026-12-08', budget: 999, paid: 0, cancelled: true },
    ],
  })
  // 450 − 14×25 − (150 − 50) = 0 on the last day → below the RM50 buffer
  assert.equal(r.minBalance, 0)
  assert.equal(r.safeToSpend, 0)
  assert.equal(r.riskDate, '2026-12-14')
})

test('partially received receivable only adds the remainder', () => {
  const r = computeLifeline({
    ...base,
    receivables: [{ expectedDate: '2026-12-05', amount: 80, received: 30 }],
  })
  assert.equal(r.safeToSpend, 100)
})

test('What-if extra spend lowers safe-to-spend by the same amount', () => {
  const r = computeLifeline({ ...base, extraSpend: 30 })
  assert.equal(r.safeToSpend, 20)
  assert.equal(r.days[0].outflow, 55)
})

test('risk day and shortfall day when money runs out', () => {
  const r = computeLifeline({ ...base, balance: 100 })
  assert.equal(r.riskDate, '2026-12-04') // 25 < 50 buffer
  assert.equal(r.shortfallDate, '2026-12-06') // -25
  assert.equal(r.daysCovered, 4)
  assert.equal(r.safeToSpend, 0)
})

test('overdue unpaid event is charged today', () => {
  const r = computeLifeline({ ...base, events: [{ date: '2026-11-28', budget: 40, paid: 0 }] })
  assert.equal(r.days[0].outflow, 65)
  assert.equal(r.safeToSpend, 10)
})

test('no floating-point drift on sen amounts', () => {
  const r = computeLifeline({ ...base, balance: 0.3, dailyEssential: 0.1, emergencyBuffer: 0, nextIncomeDate: '2026-12-05' })
  assert.deepEqual(r.days.map((d) => d.balance), [0.2, 0.1, 0])
  assert.equal(r.safeToSpend, 0)
})

test('income today or overdue still returns a one-day projection', () => {
  const r = computeLifeline({ ...base, nextIncomeDate: '2026-12-01' })
  assert.equal(r.daysUntilIncome, 1)
  assert.equal(r.safeToSpend, 375)
})
