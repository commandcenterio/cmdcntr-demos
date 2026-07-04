/**
 * Bolt problem 3: a data model with no constraints.
 *
 * BUG (bug/bolt-production-fixes): the generated schema makes everything
 * optional and enforces nothing. No foreign key, no NOT NULL, no CHECK. Every
 * bad row is accepted, so the corruption lands in production, not in a test.
 *
 * The fix on `main` writes the invariants into the schema and lets the
 * database reject bad rows at insert time.
 */

import Database from 'better-sqlite3'

export interface OrderInput {
  id: string
  userId: string | null
  total: number
  status: string
}

/** Build an in-memory orders database the way Bolt tends to generate it. */
export function createOrdersDb(): Database.Database {
  const db = new Database(':memory:')
  db.exec(`
    CREATE TABLE orders (
      id      TEXT PRIMARY KEY,
      user_id TEXT,
      total   INTEGER,
      status  TEXT
    );
  `)
  return db
}

/** Insert an order. With no constraints, nothing here can throw on bad data. */
export function insertOrder(db: Database.Database, o: OrderInput): void {
  db.prepare('INSERT INTO orders (id, user_id, total, status) VALUES (?, ?, ?, ?)').run(
    o.id,
    o.userId,
    o.total,
    o.status,
  )
}
