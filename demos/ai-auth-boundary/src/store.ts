/**
 * A minimal in-memory data store, standing in for the database and session
 * table a real app would have. Kept dependency-free so the demo clones and
 * runs anywhere. The auth boundary bug and its fix live entirely in the
 * request handler (src/app.ts), not here.
 */

export interface Order {
  id: string
  userId: string
  item: string
  total: number
}

export interface Session {
  token: string
  userId: string
}

/** Two users, each with their own orders. */
export const orders: Order[] = [
  { id: 'ord_alice_1', userId: 'user_alice', item: 'Pro plan', total: 4900 },
  { id: 'ord_alice_2', userId: 'user_alice', item: 'Extra seats', total: 1500 },
  { id: 'ord_bob_1', userId: 'user_bob', item: 'Starter plan', total: 900 },
]

/** Active sessions, keyed by bearer token. */
export const sessions: Session[] = [
  { token: 'alice-token', userId: 'user_alice' },
  { token: 'bob-token', userId: 'user_bob' },
]
