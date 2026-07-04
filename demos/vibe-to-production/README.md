# vibe-to-production

Runnable proof for [From Vibe Code to Production: A Migration Playbook](https://cmdcntr.io/blog/vibe-coding/vibe-code-to-production-migration-playbook).

The playbook has five steps. This demo proves the one with the highest payoff
per line: **step 2, pin the data model.** A vibe-coded store trusts the client
and pushes whatever arrives, so a malformed order slips in and the revenue
report is silently wrong. The migration extracts a real order model, validates
at the boundary, and locks the invariant with the first test.

## Run it

```bash
git clone https://github.com/commandcenterio/cmdcntr-demos.git
cd cmdcntr-demos/demos/vibe-to-production
pnpm install
pnpm test
```

On `main`, all tests pass. The model is pinned.

## See the bug fail

```bash
git checkout bug/vibe-to-production
pnpm test
```

The same suite fails: `addOrder` accepts a null total and a negative total, so
the "rejects" tests fail and the revenue report can no longer be trusted. The
only file that differs is `src/orders.ts`.

## Before (bug/vibe-to-production)

```ts
export function createOrderStore() {
  const orders = []
  return {
    // Trusts the client: stores whatever arrives.
    addOrder(input) { orders.push(input); return input },
    monthlyRevenue() { return orders.reduce((sum, o) => sum + o.total, 0) },
    all() { return [...orders] },
  }
}
```

## After (main)

```ts
addOrder(input) {
  if (!input.id) throw new Error('order.id is required')
  if (!input.userId) throw new Error('order.userId is required')
  if (typeof input.total !== 'number' || Number.isNaN(input.total)) {
    throw new Error('order.total must be a number')
  }
  if (input.total < 0) throw new Error('order.total must be >= 0')
  const order = { id: input.id, userId: input.userId, total: input.total }
  orders.push(order)
  return order
}
```

Pin the model, then write the test that would have caught the corruption. Now
you can refactor the rest of the app behind that safety net.
