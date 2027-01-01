import { createHash } from "node:crypto";
import { cache } from "react";
import { normalizePhone } from "../../shared/phone";
import { notify } from "../notifications/service";
import { findOrderableProducts, reserveStock, returnStock } from "../products/service";
import type { Product } from "../products/types";
import { clearStoreCache } from "../stores/cache";
import { formatMoney } from "../stores/money";
import { duplicateKeyFields } from "../stores/repository";
import {
  getOwnerStore,
  getPublishedStore,
  invalidFromZod,
  takeOrderNumber,
  toInvalid,
  type InvalidResult,
} from "../stores/service";
import type { Store } from "../stores/types";
import { toOrderFilter } from "./search";
import { priceOrder, quantitiesByProduct } from "./pricing";
import {
  countOrderRecords,
  countOrders,
  countOrdersPerStore,
  findOrderById,
  findOrderByRequest,
  findOrders,
  insertOrder,
  moveOrder,
  removeOrder,
  sumSales,
  type NewOrder,
} from "./repository";
import {
  ORDERS_PER_VISITOR_HOUR,
  nextStatuses,
  orderStatuses,
  placeOrderSchema,
  updateOrderSchema,
  type Order,
  type OrderSearch,
  type OrderStatus,
  type PlacedOrder,
  type SalesSummary,
} from "./types";

const HOUR_MS = 60 * 60 * 1000;

export type PlaceOrderResult =
  | { ok: true; value: PlacedOrder }
  | { ok: false; code: "store_not_found" | "rate_limited" | "price_changed" }
  | { ok: false; code: "out_of_stock"; productIds: string[] }
  | InvalidResult;

export type OrderResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: "order_not_found" | "invalid_status" }
  | InvalidResult;

type Quantities = [productId: string, quantity: number][];

type OrderDraft = Omit<NewOrder, "number">;

const rateLimited = { ok: false, code: "rate_limited" } as const;
const orderNotFound = { ok: false, code: "order_not_found" } as const;

function placed(order: PlacedOrder): PlaceOrderResult {
  return { ok: true, value: { number: order.number, total: order.total, currency: order.currency } };
}

// Raw IPs are never stored: only this hash, which cannot be reversed without the secret.
function hashVisitor(ip: string, storeId: string): string {
  const secret = process.env.INQUIRY_HASH_SECRET || process.env.BETTER_AUTH_SECRET || "";
  return createHash("sha256").update(`${ip}${storeId}${secret}`).digest("hex");
}

function countRecentOrders(storeId: string, visitorHash: string): Promise<number> {
  return countOrders({ storeId, visitorHash, createdAt: { $gte: new Date(Date.now() - HOUR_MS) } });
}

// A twin request with the same requestId may have taken the last stock: it is not "out of stock".
async function outOfStock(
  storeId: string,
  requestId: string,
  productIds: string[],
): Promise<PlaceOrderResult> {
  const twin = await findOrderByRequest(storeId, requestId);
  return twin ? placed(twin) : { ok: false, code: "out_of_stock", productIds };
}

// Puts stock back. The store page changes only when a product stops being sold out.
async function releaseStock(store: Store, quantities: Quantities): Promise<void> {
  let restocked = false;

  for (const [productId, quantity] of quantities) {
    const result = await returnStock(store.id, productId, quantity);
    restocked ||= result?.remaining === quantity;
  }

  if (restocked) {
    clearStoreCache(store.slug);
  }
}

function findShortProducts(products: Product[], quantities: Quantities): string[] {
  const stock = new Map(products.map((product) => [product.id, product.stock]));
  return quantities.filter(([id, quantity]) => (stock.get(id) ?? 0) < quantity).map(([id]) => id);
}

// Reserves every product and saves the order, or leaves the stock as it was.
async function reserveAndSave(
  store: Store,
  draft: OrderDraft,
  quantities: Quantities,
): Promise<Order | { soldOutId: string }> {
  const reserved: Quantities = [];
  let soldOut = false;
  let order: Order;

  try {
    for (const [productId, quantity] of quantities) {
      const result = await reserveStock(store.id, productId, quantity);

      if (!result) {
        await releaseStock(store, reserved);
        return { soldOutId: productId };
      }

      reserved.push([productId, quantity]);
      soldOut ||= result.remaining === 0;
    }

    order = await insertOrder({ ...draft, number: await takeOrderNumber(store.id) });
  } catch (error) {
    await releaseStock(store, reserved);
    throw error;
  }

  if (soldOut) {
    clearStoreCache(store.slug);
  }

  return order;
}

async function saveOrder(
  store: Store,
  draft: OrderDraft,
  quantities: Quantities,
): Promise<PlaceOrderResult> {
  let order: Order | { soldOutId: string };

  try {
    order = await reserveAndSave(store, draft, quantities);
  } catch (error) {
    // A parallel request with the same requestId saved its order first.
    const twin = duplicateKeyFields(error)?.includes("requestId")
      ? await findOrderByRequest(store.id, draft.requestId)
      : null;

    if (twin) {
      return placed(twin);
    }

    throw error;
  }

  if ("soldOutId" in order) {
    return outOfStock(store.id, draft.requestId, [order.soldOutId]);
  }

  // Parallel orders can all pass the first limit check, so it is checked again after saving.
  if ((await countRecentOrders(store.id, draft.visitorHash)) > ORDERS_PER_VISITOR_HOUR) {
    await removeOrder(store.id, order.id);
    await releaseStock(store, quantities);
    return rateLimited;
  }

  await notify(store.ownerId, "order_received", {
    number: order.number,
    customerName: order.customer.name,
    total: formatMoney(order.total, order.currency, store.locale),
  });

  return placed(order);
}

export async function placeOrder(slug: string, body: unknown, ip: string): Promise<PlaceOrderResult> {
  const store = await getPublishedStore(slug);

  if (!store) {
    return { ok: false, code: "store_not_found" };
  }

  const parsed = placeOrderSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { requestId, customer, items, expectedTotal, website } = parsed.data;

  // Bots that fill the honeypot get a normal-looking answer and nothing is stored.
  if (website.trim() !== "") {
    return placed({ number: 1, total: expectedTotal, currency: store.currency });
  }

  const existing = await findOrderByRequest(store.id, requestId);

  if (existing) {
    return placed(existing);
  }

  const phone = normalizePhone(customer.phone);

  if (!phone) {
    return toInvalid([{ path: "customer.phone", message: "Enter a valid phone number." }]);
  }

  const visitorHash = hashVisitor(ip, store.id);

  if ((await countRecentOrders(store.id, visitorHash)) >= ORDERS_PER_VISITOR_HOUR) {
    return rateLimited;
  }

  const products = await findOrderableProducts(store.id, items.map((item) => item.productId));
  const priced = priceOrder(items, products, store.deliveryFee);

  if (!priced.ok) {
    return priced.code === "out_of_stock" ? outOfStock(store.id, requestId, priced.productIds) : priced;
  }

  if (priced.total !== expectedTotal) {
    return { ok: false, code: "price_changed" };
  }

  const quantities: Quantities = [...quantitiesByProduct(priced.items)];
  const short = findShortProducts(products, quantities);

  if (short.length > 0) {
    return outOfStock(store.id, requestId, short);
  }

  const draft: OrderDraft = {
    storeId: store.id,
    requestId,
    visitorHash,
    customer: { ...customer, phone },
    items: priced.items,
    subtotal: priced.subtotal,
    deliveryFee: priced.deliveryFee,
    total: priced.total,
    currency: store.currency,
  };

  return saveOrder(store, draft, quantities);
}

export async function listOrders(ownerId: string): Promise<Order[]> {
  const store = await getOwnerStore(ownerId);
  return store ? findOrders(store.id) : [];
}

export async function searchOrders(ownerId: string, search: OrderSearch, limit: number): Promise<Order[] | null> {
  const store = await getOwnerStore(ownerId);
  return store ? findOrders(store.id, toOrderFilter(search), limit) : null;
}

export async function getSalesSummary(
  ownerId: string,
  days: number,
): Promise<{ currency: Store["currency"]; summary: SalesSummary } | null> {
  const store = await getOwnerStore(ownerId);
  const since = new Date(Date.now() - days * 24 * HOUR_MS);

  return store ? { currency: store.currency, summary: await sumSales(store.id, since) } : null;
}

// The home page and the menu badge both show it: read once per page.
export const countNewOrders = cache(async (ownerId: string): Promise<number> => {
  const store = await getOwnerStore(ownerId);
  return store ? countOrders({ storeId: store.id, status: "new" }) : 0;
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

  if (!store) {
    return orderNotFound;
  }

  const parsed = updateOrderSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { status } = parsed.data;
  const order = await moveOrder(store.id, orderId, statusesBefore(status), status);

  if (!order) {
    const exists = await findOrderById(store.id, orderId);
    return exists ? { ok: false, code: "invalid_status" } : orderNotFound;
  }

  // Only the request that made the move gets here, so the stock goes back once.
  if (status === "cancelled") {
    await releaseStock(store, [...quantitiesByProduct(order.items)]);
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
