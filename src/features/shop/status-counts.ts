import { orderStatuses, type OrderStatus } from "../orders/types";

export type OrderFilter = OrderStatus | "all";

export const orderFilters: readonly OrderFilter[] = ["all", ...orderStatuses];

export function filterOrders<T extends { status: OrderStatus }>(orders: T[], filter: OrderFilter): T[] {
  return filter === "all" ? orders : orders.filter((order) => order.status === filter);
}

export function countByStatus(orders: { status: OrderStatus }[]): Record<OrderFilter, number> {
  const counts = { all: orders.length, new: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0 };

  for (const order of orders) {
    counts[order.status] += 1;
  }

  return counts;
}
