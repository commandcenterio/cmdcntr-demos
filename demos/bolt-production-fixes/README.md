# bolt-production-fixes

Runnable proof for [6 Bolt.new Problems That Break Apps in Production](https://cmdcntr.io/blog/ai-builder-guides/fix-bolt-new-app-6-problems).

The article lists six problems. Three of them are cleanly reproducible with a
failing-then-passing test, so those are the three proven here:

1. **Environment variables that only exist in the preview** (`src/env.ts`)
2. **Authentication that protects the screen, not the data** (`src/auth.ts`)
3. **A data model with no constraints** (`src/data-model.ts`, real SQL via better-sqlite3)

The other three (token limits, deploy dry runs, unhappy-path error handling)
are process and environment failures rather than a single unit-testable bug, so
the article describes them without a proof claim. We do not fake what we cannot
reproduce.

## Run it

```bash
git clone https://github.com/commandcenterio/cmdcntr-demos.git
cd cmdcntr-demos/demos/bolt-production-fixes
pnpm install
pnpm test
```

On `main`, all tests pass.

## See the bugs fail

```bash
git checkout bug/bolt-production-fixes
pnpm test
```

The same suite fails, one failure per problem: a missing env var returns
undefined instead of throwing, the documents endpoint hands any logged-in user
another user's document, and the constraint-free schema accepts orders with no
user, a negative total, and an invalid status.

## The three fixes (main)

**1. Fail loudly on a missing key:**

```ts
export function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error('Missing required env var: ' + name)
  return value
}
```

**2. Enforce identity and ownership on the server** (see the ai-auth-boundary
demo for the full breakdown):

```ts
export function getDocument(token: string | undefined, id: string): DocResult {
  const userId = token ? sessions[token] : undefined
  if (!userId) return { status: 401, doc: null }
  const doc = docs.find((d) => d.id === id && d.ownerId === userId)
  if (!doc) return { status: 404, doc: null }
  return { status: 200, doc }
}
```

**3. Write the invariants into the schema and let the database enforce them:**

```sql
CREATE TABLE orders (
  id      TEXT PRIMARY KEY,
  user_id TEXT    NOT NULL REFERENCES users(id),
  total   INTEGER NOT NULL CHECK (total >= 0),
  status  TEXT    NOT NULL CHECK (status IN ('pending','paid','shipped','cancelled'))
);
```

Adding these constraints is how you find the bad data that is already there:
the insert that used to succeed now throws.
