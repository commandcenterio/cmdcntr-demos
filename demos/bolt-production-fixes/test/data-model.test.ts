import { describe, it, expect } from 'vitest'
import { createOrdersDb, insertOrder } from '../src/data-model'

describe('orders schema (Bolt problem 3: a data model with no constraints)', () => {
  it('accepts a valid order', () => {
    const db = createOrdersDb()
    expect(() =>
      insertOrder(db, { id: 'o_ok', userId: 'user_alice', total: 4900, status: 'paid' }),
    ).not.toThrow()
  })

  it('rejects an order with no user (NOT NULL)', () => {
    const db = createOrdersDb()
    expect(() =>
      insertOrder(db, { id: 'o_null', userId: null, total: 100, status: 'paid' }),
    ).toThrow()
  })

  it('rejects an order referencing a missing user (foreign key)', () => {
    const db = createOrdersDb()
    expect(() =>
      insertOrder(db, { id: 'o_ghost', userId: 'user_ghost', total: 100, status: 'paid' }),
    ).toThrow()
  })

  it('rejects a negative total (CHECK)', () => {
    const db = createOrdersDb()
    expect(() =>
      insertOrder(db, { id: 'o_neg', userId: 'user_alice', total: -5, status: 'paid' }),
    ).toThrow()
  })

  it('rejects an unknown status (CHECK)', () => {
    const db = createOrdersDb()
    expect(() =>
      insertOrder(db, { id: 'o_bad', userId: 'user_alice', total: 100, status: 'banana' }),
    ).toThrow()
  })
})
