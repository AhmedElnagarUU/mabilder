// What a seller does with the orders of the store and of the landing pages.
import { cache } from "react";
import { getOwnerStore, invalidFromZod, type InvalidResult } from "../stores/service";
import type { Store } from "../stores/types";
import { booksOf } from "./book";
import { quantitiesByProduct } from "./pricing";
import {
  countOrderRecords,
  countOrders,
  countOrdersPerStore,
  findOrderById,
  findOrders,
  moveOrder,
  sumSales,
} from "./repository";
import { toOrderFilter } from "./search";
import { putStockBack } from "./stock";
import {
  nextStatuses,
  orderStatuses,
  updateOrderSchema,
  type Order,
  type OrderSearch,
  type OrderStatus,
  type SalesSummary,
} from "./types";

export { placeOrder, placePageOrder, type PlaceOrderResult } from "./place-order";

const HOUR_MS = 60 * 60 * 1000;

export type OrderResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: "order_not_found" | "invalid_status" }
  | InvalidResult;

const orderNotFound = { ok: false, code: "order_not_found" } as const;

async function findBooks(ownerId: string): Promise<string[]> {
  return booksOf(ownerId, await getOwnerStore(ownerId));
}

export async function listOrders(ownerId: string): Promise<Order[]> {
  return findOrders(await findBooks(ownerId));
}

// Without a store, the currency is that of the newest landing page order. null: no store and no orders.
async function findSalesCurrency(store: Store | null, books: string[]): Promise<Store["currency"] | null> {
  return store?.currency ?? (await findOrders(books, {}, 1))[0]?.currency ?? null;
}

export async function searchOrders(ownerId: string, search: OrderSearch, limit: number): Promise<Order[] | null> {
  const store = await getOwnerStore(ownerId);
  const books = booksOf(ownerId, store);

  return (await findSalesCurrency(store, books)) ? findOrders(books, toOrderFilter(search), limit) : null;
}

// Every order is counted; money of different currencies is never added, so only `currency` is summed.
export async function getSalesSummary(
  ownerId: string,
  days: number,
): Promise<{ currency: Store["currency"]; summary: SalesSummary } | null> {
  const store = await getOwnerStore(ownerId);
  const books = booksOf(ownerId, store);
  const currency = await findSalesCurrency(store, books);
  const since = new Date(Date.now() - days * 24 * HOUR_MS);

  return currency && { currency, summary: await sumSales(books, currency, since) };
}

// The home page and the menu badge both show it: read once per page.
export const countNewOrders = cache(async (ownerId: string): Promise<number> => {
  return countOrders({ storeId: { $in: await findBooks(ownerId) }, status: "new" });
});

function statusesBefore(status: OrderStatus): OrderStatus[] {
  return orderStatuses.filter((from) => nextStatuses[from].includes(status));
}

// Allowed after the trial too: work that customers already paid for is never blocked.
export async function updateOrderStatus(
  ownerId: string,
  orderId: string,
  body: unknown,
): Promise<OrderResult<Order>> {
  const store = await getOwnerStore(ownerId);
  const books = booksOf(ownerId, store);

  if (!(await findOrderById(books, orderId))) {
    return orderNotFound;
  }

  const parsed = updateOrderSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { status } = parsed.data;
  const order = await moveOrder(books, orderId, statusesBefore(status), status);

  if (!order) {
    return { ok: false, code: "invalid_status" };
  }

  // Only the request that made the move gets here, so the stock goes back once.
  if (status === "cancelled") {
    await putStockBack({ store, pageId: order.pageId }, [...quantitiesByProduct(order.items)]);
  }

  return { ok: true, value: order };
}

// Counts only, for the admin area: it never sees who ordered.
export function countOrdersByStore(storeIds: string[], since?: Date): Promise<Map<string, number>> {
  return countOrdersPerStore(storeIds, since);
}

export function countOrdersSince(since: Date): Promise<number> {
  return countOrderRecords(since);
}
