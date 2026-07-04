/**
 * The first test the playbook tells you to write: lock the invariant that the
 * revenue report depends on. Identical on both branches.
 *   - main:               passes (the model is pinned)
 *   - bug/vibe-to-production: fails (the store trusts the client, bad data gets in)
 */

import { describe, it, expect } from 'vitest'
import { createOrderStore } from '../src/orders'

describe('order store (playbook step 2: pin the data model)', () => {
  it('sums a clean set of orders correctly', () => {
    const store = createOrderStore()
    store.addOrder({ id: 'o1', userId: 'u1', total: 100 })
    store.addOrder({ id: 'o2', userId: 'u1', total: 50 })
    expect(store.monthlyRevenue()).toBe(150)
  })

  it('rejects a null total instead of silently corrupting the report', () => {
    const store = createOrderStore()
    expect(() => store.addOrder({ id: 'bad', userId: 'u1', total: null })).toThrow()
    // The report stays trustworthy because the bad row never landed.
    store.addOrder({ id: 'o1', userId: 'u1', total: 100 })
    expect(store.monthlyRevenue()).toBe(100)
  })

  it('rejects a negative total', () => {
    const store = createOrderStore()
    expect(() => store.addOrder({ id: 'neg', userId: 'u1', total: -20 })).toThrow()
  })

  it('rejects an order with no user', () => {
    const store = createOrderStore()
    expect(() => store.addOrder({ id: 'nou', userId: '', total: 10 })).toThrow()
  })
})
