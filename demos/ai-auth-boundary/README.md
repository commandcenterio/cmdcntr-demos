# ai-auth-boundary

Runnable proof for [Why AI-Generated Authentication Always Breaks](https://cmdcntr.io/blog/fix-ai-code/why-ai-generated-authentication-breaks).

AI tools build a convincing login screen and almost never build a real security
boundary. The UI checks who you are. The endpoint behind it does not. This demo
reproduces that exact bug and proves the server-side fix with a passing test
suite.

## Run it

```bash
git clone https://github.com/commandcenterio/cmdcntr-demos.git
cd cmdcntr-demos/demos/ai-auth-boundary
pnpm install
pnpm test
```

On `main`, all tests pass. The auth boundary holds.

## See the bug fail

```bash
git checkout bug/ai-auth-boundary
pnpm test
```

The same suite now fails, for the real reason: `GET /api/orders` answers an
unauthenticated request with every user's orders, and `GET /api/orders/:id`
returns a record the caller does not own (an IDOR). The only file that differs
between `main` and `bug/ai-auth-boundary` is `src/app.ts`, and the diff is
exactly the fix below.

## Poke it by hand

```bash
pnpm start
curl http://localhost:8787/api/orders                                             # 401, no data
curl -H "authorization: Bearer alice-token" http://localhost:8787/api/orders      # only Alice's orders
curl -H "authorization: Bearer alice-token" http://localhost:8787/api/orders/ord_bob_1  # 404
```

## The bug (bug/ai-auth-boundary)

The generated endpoint returns everyone's data, and the detail route looks up
by id alone:

```ts
export function handle(req: ApiRequest): ApiResponse {
  // GET /api/orders as generated: no auth, returns everyone's orders.
  if (req.method === 'GET' && req.path === '/api/orders') {
    return { status: 200, body: orders }
  }
  // GET /api/orders/:id as generated: looks up by id only (IDOR).
  const detail = req.path.match(/^\/api\/orders\/([^/]+)$/)
  if (req.method === 'GET' && detail) {
    const order = orders.find((o) => o.id === detail[1])
    if (!order) return { status: 404, body: { error: 'Not found' } }
    return { status: 200, body: order }
  }
  return { status: 404, body: { error: 'Not found' } }
}
```

## The fix (main)

Every endpoint that returns user data verifies identity on the server, scopes
the query to the owner, and fails closed:

```ts
export function handle(req: ApiRequest): ApiResponse {
  try {
    // 1. Identity: who is asking, verified server-side.
    if (req.method === 'GET' && req.path === '/api/orders') {
      const userId = requireUser(req, sessions)
      // 2. Ownership: scope the query to this user.
      const mine = orders.filter((o) => o.userId === userId)
      return { status: 200, body: mine }
    }

    const detail = req.path.match(/^\/api\/orders\/([^/]+)$/)
    if (req.method === 'GET' && detail) {
      const userId = requireUser(req, sessions)
      // Ownership is part of the lookup, not an afterthought.
      const order = orders.find((o) => o.id === detail[1] && o.userId === userId)
      // 3. Fail closed: no owned row means 404, never leak existence.
      if (!order) return { status: 404, body: { error: 'Not found' } }
      return { status: 200, body: order }
    }

    return { status: 404, body: { error: 'Not found' } }
  } catch (err) {
    if (err instanceof UnauthorizedError) return { status: 401, body: { error: 'Unauthorized' } }
    throw err
  }
}
```

## Notes on fidelity

The data store here is an in-memory array so the demo clones and runs with no
database. In a real Command Center codebase the ownership check is the same
shape, expressed in the query: `where: and(eq(orders.id, id), eq(orders.userId,
user.id))`. The bug, the fix, and the three-part rule (identity, ownership,
fail closed) are identical. Only the storage layer is simplified.
