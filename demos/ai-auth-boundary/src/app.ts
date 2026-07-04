/**
 * The BUG handler (bug/ai-auth-boundary branch).
 *
 * This is what the AI tool generates when you ask it to "add authentication."
 * It builds the login screen and the protected UI, but the endpoint behind the
 * dashboard has no boundary of its own:
 *   - GET /api/orders answers anyone, and returns every user's orders.
 *   - GET /api/orders/:id looks up by id alone, so any caller can read any
 *     order by changing the id (an IDOR).
 *
 * The fix lives on `main`. The test suite in test/ is identical on both
 * branches; here it fails for the real reason.
 */

import { orders } from './store'
import type { ApiRequest, ApiResponse } from './http'

export function handle(req: ApiRequest): ApiResponse {
  // GET /api/orders: as generated, no auth, returns everyone's orders.
  if (req.method === 'GET' && req.path === '/api/orders') {
    return { status: 200, body: orders }
  }

  // GET /api/orders/:id: as generated, looks up by id only (IDOR).
  const detail = req.path.match(/^\/api\/orders\/([^/]+)$/)
  if (req.method === 'GET' && detail) {
    const order = orders.find((o) => o.id === detail[1])
    if (!order) return { status: 404, body: { error: 'Not found' } }
    return { status: 200, body: order }
  }

  return { status: 404, body: { error: 'Not found' } }
}
