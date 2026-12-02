// POST /api/onboarding — create or update the profile (balance, daily needs, buffer, next income).
import { z } from 'zod'
import { check, route } from '../lib/server.js'
import { buildState } from '../lib/state.js'

const Rm = z.number().finite().multipleOf(0.01)
const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

const Body = z.object({
  balance: Rm,
  dailyEssential: Rm.min(0),
  emergencyBuffer: Rm.min(0),
  nextIncomeDate: IsoDate,
  nextIncomeAmount: Rm.min(0).nullish(),
  displayName: z.string().trim().max(60).nullish(),
})

export default route({
  POST: async ({ req, db }) => {
    const b = Body.parse(req.body)
    check(
      await db.rpc('save_onboarding', {
        p_balance: b.balance,
        p_daily_essential: b.dailyEssential,
        p_emergency_buffer: b.emergencyBuffer,
        p_next_income_date: b.nextIncomeDate,
        p_next_income_amount: b.nextIncomeAmount ?? null,
        p_display_name: b.displayName ?? null,
      }),
    )
    return buildState(db)
  },
})
