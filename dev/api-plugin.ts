// Dev only: serve the Vercel functions in api/ from the Vite dev server,
// so `npm run dev` runs frontend + API together without the Vercel CLI.
// Mirrors Vercel's file routing: api/state.ts → /api/state,
// api/transactions/[id].ts → /api/transactions/123 (with req.query.id = "123").
import fs from 'node:fs'
import path from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv, type Plugin, type ViteDevServer } from 'vite'

const API_DIR = path.resolve('api')

function resolveRoute(segments: string[]): { file: string; params: Record<string, string> } | null {
  let dir = API_DIR
  const params: Record<string, string> = {}
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]
    const last = i === segments.length - 1
    const entries = fs.existsSync(dir) ? fs.readdirSync(dir) : []
    const dynamic = entries.find((e) => /^\[.+\](\.ts)?$/.test(e))

    if (last) {
      if (entries.includes(`${seg}.ts`)) return { file: path.join(dir, `${seg}.ts`), params }
      if (entries.includes(seg) && fs.existsSync(path.join(dir, seg, 'index.ts')))
        return { file: path.join(dir, seg, 'index.ts'), params }
      if (dynamic?.endsWith('.ts')) {
        params[dynamic.slice(1, -4)] = seg
        return { file: path.join(dir, dynamic), params }
      }
      return null
    }
    if (entries.includes(seg) && fs.statSync(path.join(dir, seg)).isDirectory()) {
      dir = path.join(dir, seg)
    } else if (dynamic && !dynamic.endsWith('.ts')) {
      params[dynamic.slice(1, -1)] = seg
      dir = path.join(dir, dynamic)
    } else {
      return null
    }
  }
  return null
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  for await (const c of req) chunks.push(c as Buffer)
  if (!chunks.length) return undefined
  const raw = Buffer.concat(chunks)
  const type = req.headers['content-type'] ?? ''
  if (type.includes('application/json')) return JSON.parse(raw.toString('utf8'))
  if (type.startsWith('text/')) return raw.toString('utf8')
  return raw
}

async function handle(server: ViteDevServer, req: IncomingMessage, res: ServerResponse, next: () => void) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  if (!url.pathname.startsWith('/api/')) return next()

  const route = resolveRoute(url.pathname.slice('/api/'.length).split('/').filter(Boolean))
  if (!route) {
    res.statusCode = 404
    res.setHeader('content-type', 'application/json')
    return res.end(JSON.stringify({ error: 'not_found' }))
  }

  const query: Record<string, string | string[]> = { ...route.params }
  for (const [k, v] of url.searchParams) query[k] = v

  try {
    const body = await readBody(req)
    const vreq = Object.assign(req, { query, body, cookies: {} })
    const vres = Object.assign(res, {
      status(code: number) {
        res.statusCode = code
        return vres
      },
      json(obj: unknown) {
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify(obj))
        return vres
      },
      send(data: unknown) {
        if (typeof data === 'object' && data !== null && !Buffer.isBuffer(data)) return vres.json(data)
        res.end(data as string)
        return vres
      },
    })
    const mod = await server.ssrLoadModule(route.file)
    await mod.default(vreq, vres)
  } catch (err) {
    console.error(err)
    if (!res.headersSent) {
      res.statusCode = 500
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify({ error: 'internal_error' }))
    }
  }
}

export function vercelApiDev(): Plugin {
  return {
    name: 'vercel-api-dev',
    apply: 'serve',
    configResolved(config) {
      // Server code reads process.env, like on Vercel.
      Object.assign(process.env, loadEnv(config.mode, config.root, ''))
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        handle(server, req, res, next)
      })
    },
  }
}
