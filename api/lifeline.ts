// GET /api/lifeline?extra=100 — What-if, read-only.
// Returns the current lifeline plus the "spend extra" scenario,
// both with friends paying back on time and late.
import { HttpError, route } from '../lib/server.js'
import { lifelineFor, loadUserData } from '../lib/state.js'

export default route({
  GET: async ({ req, db }) => {
    const extra = Number(req.query.extra ?? 0)
    if (!Number.isFinite(extra) || extra < 0) throw new HttpError(400, 'invalid_extra')

    const data = await loadUserData(db)
    if (!data) throw new HttpError(409, 'profile_missing')

    const current = lifelineFor(data)
    const onTime = lifelineFor(data, { extraSpend: extra, receivablesOnTime: true })
    const late = lifelineFor(data, { extraSpend: extra, receivablesOnTime: false })

    return {
      extra,
      current,
      onTime,
      late,
      safeToSpend: { before: current.safeToSpend, onTime: onTime.safeToSpend, late: late.safeToSpend },
    }
  },
})
