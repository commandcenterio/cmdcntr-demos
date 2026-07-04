/**
 * The FIXED handler (main branch).
 *
 * Every endpoint that returns user data does three things, in order:
 *   1. Identity: who is asking, verified server-side (requireUser).
 *   2. Ownership: the query itself is scoped to that user. We never fetch a
 *      record and then decide whether to return it.
 *   3. Fail closed: a missing row is a 404. We do not leak existence.
 *
 * Compare against the `bug/ai-auth-boundary` branch, where this file skips all
 * three and the same test suite fails.
 */

import { orders, sessions } from './store'
import { requireUser, UnauthorizedError, type ApiRequest, type ApiResponse } from './http'

export function handle(req: ApiRequest): ApiResponse {
  try {
    // GET /api/orders: list, scoped to the caller.
    if (req.method === 'GET' && req.path === '/api/orders') {
      const userId = requireUser(req, sessions)
      const mine = orders.filter((o) => o.userId === userId)
      return { status: 200, body: mine }
    }

    // GET /api/orders/:id: detail, ownership enforced inside the lookup.
    const detail = req.path.match(/^\/api\/orders\/([^/]+)$/)
    if (req.method === 'GET' && detail) {
      const userId = requireUser(req, sessions)
      const id = detail[1]
      // Ownership is part of the query, not an afterthought.
      const order = orders.find((o) => o.id === id && o.userId === userId)
      // Fail closed: no owned row means not found. Do not leak that it exists.
      if (!order) return { status: 404, body: { error: 'Not found' } }
      return { status: 200, body: order }
    }

    return { status: 404, body: { error: 'Not found' } }
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return { status: 401, body: { error: 'Unauthorized' } }
    }
    throw err
  }
}
