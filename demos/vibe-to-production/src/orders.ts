/**
 * Migration playbook, step 2: pin the data model.
 *
 * BUG (bug/vibe-to-production): the vibe-coded store. It trusts the client and
 * pushes whatever arrives, with no model and no validation. A null or negative
 * total slips straight in, and the revenue report is silently wrong.
 *
 * The fix on `main` extracts a validated model so bad data is rejected at the
 * boundary and the report can trust every row.
 */

export interface Order {
  id: string
  userId: string
  total: number
}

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
    // Trusts the client: stores whatever arrives.
    addOrder(input) {
      const order = input as Order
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
