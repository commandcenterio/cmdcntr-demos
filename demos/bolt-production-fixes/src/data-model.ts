/**
 * Bolt problem 3: a data model with no constraints.
 *
 * FIXED (main): the schema writes the invariants down and the database
 * enforces them. A foreign key, NOT NULL, and CHECK constraints reject bad
 * rows at the point of insert.
 *
 * On `bug/bolt-production-fixes` the schema makes everything optional and
 * enforces nothing, so every bad row is accepted and the corruption lands in
 * production instead of the test suite.
 */

import Database from 'better-sqlite3'

export interface OrderInput {
  id: string
  userId: string | null
  total: number
  status: string
}

/** Build an in-memory orders database with the constraints a real app needs. */
export function createOrdersDb(): Database.Database {
  const db = new Database(':memory:')
  db.pragma('foreign_keys = ON')
  db.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY
    );
    CREATE TABLE orders (
      id      TEXT PRIMARY KEY,
      user_id TEXT    NOT NULL REFERENCES users(id),
      total   INTEGER NOT NULL CHECK (total >= 0),
      status  TEXT    NOT NULL CHECK (status IN ('pending','paid','shipped','cancelled'))
    );
  `)
  db.prepare('INSERT INTO users (id) VALUES (?)').run('user_alice')
  return db
}

/** Insert an order. Throws if the row violates a constraint. */
export function insertOrder(db: Database.Database, o: OrderInput): void {
  db.prepare('INSERT INTO orders (id, user_id, total, status) VALUES (?, ?, ?, ?)').run(
    o.id,
    o.userId,
    o.total,
    o.status,
  )
}
