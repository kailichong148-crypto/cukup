// GET /api/state — everything the Home screen needs.
import { route } from '../lib/server.js'
import { buildState } from '../lib/state.js'

export default route({
  GET: ({ db }) => buildState(db),
})
