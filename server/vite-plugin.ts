import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv, type Connect, type Plugin } from 'vite'
import { handleAi } from './ai'

const MAX_BODY = 32_000

/** 開発サーバーに /api/ai を足す。キーは .env.local の ANTHROPIC_API_KEY から読む */
export function aiApi(): Plugin {
  let env: Record<string, string> = {}
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/ai') return next()
    void respond(req, res).catch(() => {
      res.statusCode = 500
      res.end()
    })
  }
  async function respond(req: IncomingMessage, res: ServerResponse) {
    const chunks: Buffer[] = []
    let size = 0
    for await (const c of req) {
      size += (c as Buffer).length
      if (size > MAX_BODY) {
        res.statusCode = 413
        return void res.end()
      }
      chunks.push(c as Buffer)
    }
    const request = new Request('http://localhost/api/ai', {
      method: req.method,
      headers: { 'content-type': req.headers['content-type'] ?? '' },
      body: chunks.length ? Buffer.concat(chunks) : undefined,
    })
    const out = await handleAi(request, env)
    res.statusCode = out.status
    res.setHeader('Content-Type', out.headers.get('content-type') ?? 'application/json')
    res.end(await out.text())
  }
  return {
    name: 'ai-api',
    configResolved(config) {
      env = loadEnv(config.mode, config.root, 'ANTHROPIC_')
    },
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}
