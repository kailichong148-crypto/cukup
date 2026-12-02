// Shared plumbing for every /api route: auth, JSON responses, error mapping.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { ZodError } from 'zod'

const SUPABASE_URL = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY

export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export interface Ctx {
  req: VercelRequest
  res: VercelResponse
  db: SupabaseClient // acts as the signed-in user, so RLS applies
  userId: string
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'
type Handler = (ctx: Ctx) => Promise<unknown>

// Errors raised inside our SQL functions → HTTP status.
const SQL_ERRORS: Record<string, number> = {
  not_authenticated: 401,
  profile_missing: 409,
  not_found: 404,
  already_settled: 409,
  invalid_amount: 400,
}

async function authenticate(req: VercelRequest): Promise<{ db: SupabaseClient; userId: string }> {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new HttpError(500, 'supabase_not_configured')
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) throw new HttpError(401, 'missing_token')

  const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await db.auth.getUser(token)
  if (error || !data.user) throw new HttpError(401, 'invalid_token')
  return { db, userId: data.user.id }
}

/** Build a Vercel handler from per-method functions. Return value is sent as JSON. */
export function route(handlers: Partial<Record<Method, Handler>>) {
  return async (req: VercelRequest, res: VercelResponse) => {
    try {
      const fn = handlers[req.method as Method]
      if (!fn) throw new HttpError(405, 'method_not_allowed')
      const { db, userId } = await authenticate(req)
      const body = await fn({ req, res, db, userId })
      if (!res.headersSent) res.status(200).json(body ?? { ok: true })
    } catch (err) {
      sendError(res, err)
    }
  }
}

export function sendError(res: VercelResponse, err: unknown) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message })
  } else if (err instanceof ZodError) {
    res.status(400).json({ error: 'invalid_input', issues: err.issues })
  } else {
    console.error(err)
    res.status(500).json({ error: 'internal_error' })
  }
}

/** Throw on a Supabase error, translating our SQL exception names to HTTP errors. */
export function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) {
    const code = result.error.message
    if (code in SQL_ERRORS) throw new HttpError(SQL_ERRORS[code], code)
    throw new Error(code)
  }
  return result.data
}

/** Path segment after a prefix, e.g. idFrom(req, 'transactions') on /api/transactions/abc → "abc". */
export function idFrom(req: VercelRequest, resource: string): string {
  const q = req.query.id
  if (typeof q === 'string' && q) return q
  const path = (req.url ?? '').split('?')[0]
  const parts = path.split('/').filter(Boolean)
  const i = parts.indexOf(resource)
  const id = i >= 0 ? parts[i + 1] : undefined
  if (!id) throw new HttpError(400, 'missing_id')
  return decodeURIComponent(id)
}
