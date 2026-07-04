/**
 * A tiny node:http wrapper so you can run the demo and poke it by hand:
 *
 *   pnpm start
 *   curl http://localhost:8787/api/orders                                  # 401, no data
 *   curl -H "authorization: Bearer alice-token" http://localhost:8787/api/orders
 *   curl -H "authorization: Bearer alice-token" http://localhost:8787/api/orders/ord_bob_1  # 404
 *
 * The passing test suite (pnpm test) is the real proof. This is here so a
 * human can watch the boundary hold in a browser or terminal.
 */

import { createServer } from 'node:http'
import { handle } from './app'

const port = Number(process.env.PORT ?? 8787)

createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`)
  const result = handle({
    method: req.method ?? 'GET',
    path: url.pathname,
    headers: { authorization: req.headers['authorization'] },
  })
  res.writeHead(result.status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(result.body, null, 2))
}).listen(port, () => {
  console.log(`ai-auth-boundary demo listening on http://localhost:${port}`)
  console.log('  GET /api/orders                (fixed: 401 without a token)')
  console.log('  GET /api/orders  + Bearer      (fixed: only your own orders)')
  console.log('  GET /api/orders/ord_bob_1 as alice  (fixed: 404, no cross-user read)')
})
