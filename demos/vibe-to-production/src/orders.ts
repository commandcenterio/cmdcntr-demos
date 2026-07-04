/**
 * Migration playbook, step 2: pin the data model.
 *
 * FIXED (main): the order model is extracted and validated at the boundary.
 * A malformed order is rejected on the way in, so the revenue report can trust
 * every row it sums.
 *
 * On `bug/vibe-to-production` the store is the vibe-coded version: it trusts
 * the client and pushes whatever arrives, so a null or negative total slips in
 * and the revenue report is silently wrong.
 */

export interface Order {
  id: string
  userId: string
  total: number
}

/** What the client sends. total is untrusted until we validate it. */
export interface OrderInput {
  id: string
  userId: string
  total: number | null | undefined
}

export interface OrderStore {
  addOrder(input: OrderInput): Order
  monthlyRevenue(): number
  all(): Order[]
}

export function createOrderStore(): OrderStore {
  const orders: Order[] = []
  return {
    addOrder(input) {
      // Pin the model: reject anything the report cannot survive.
      if (!input.id) throw new Error('order.id is required')
      if (!input.userId) throw new Error('order.userId is required')
      if (typeof input.total !== 'number' || Number.isNaN(input.total)) {
        throw new Error('order.total must be a number')
      }
      if (input.total < 0) throw new Error('order.total must be >= 0')
      const order: Order = { id: input.id, userId: input.userId, total: input.total }
      orders.push(order)
      return order
    },
    monthlyRevenue() {
      return orders.reduce((sum, o) => sum + o.total, 0)
    },
    all() {
      return [...orders]
    },
  }
}
