/**
 * The proof. This exact suite runs on both branches:
 *   - main:                passes (identity + ownership + fail closed)
 *   - bug/ai-auth-boundary: fails for the real reason (the endpoint answers
 *                           anyone, and returns records the caller does not own)
 *
 * The test never changes between branches. Only src/app.ts differs, and the
 * diff is exactly the fix the article teaches.
 */

import { describe, it, expect } from 'vitest'
import { handle } from '../src/app'
import type { ApiRequest } from '../src/http'

const req = (over: Partial<ApiRequest>): ApiRequest => ({
  method: 'GET',
  path: '/api/orders',
  headers: {},
  ...over,
})

const bearer = (token: string) => ({ authorization: `Bearer ${token}` })

describe('GET /api/orders auth boundary', () => {
  it('rejects an unauthenticated request and leaks no order data', () => {
    const res = handle(req({ headers: {} }))
    expect(res.status).toBe(401)
    // Fail closed: the response body must not contain any order.
    expect(JSON.stringify(res.body)).not.toContain('ord_')
  })

  it('returns only the calling user\'s own orders', () => {
    const res = handle(req({ headers: bearer('alice-token') }))
    expect(res.status).toBe(200)
    const ids = (res.body as { id: string }[]).map((o) => o.id)
    expect(ids).toEqual(['ord_alice_1', 'ord_alice_2'])
    expect(ids).not.toContain('ord_bob_1')
  })
})

describe('GET /api/orders/:id ownership (IDOR)', () => {
  it('lets a user read their own order by id', () => {
    const res = handle(req({ path: '/api/orders/ord_alice_1', headers: bearer('alice-token') }))
    expect(res.status).toBe(200)
    expect((res.body as { item: string }).item).toBe('Pro plan')
  })

  it('does not let a user read another user\'s order by id', () => {
    const res = handle(req({ path: '/api/orders/ord_bob_1', headers: bearer('alice-token') }))
    // Fail closed: not your row, so it is a 404, and Bob's data never appears.
    expect(res.status).toBe(404)
    expect(JSON.stringify(res.body)).not.toContain('Starter plan')
  })

  it('rejects an unauthenticated detail request', () => {
    const res = handle(req({ path: '/api/orders/ord_alice_1', headers: {} }))
    expect(res.status).toBe(401)
    expect(JSON.stringify(res.body)).not.toContain('Pro plan')
  })
})
