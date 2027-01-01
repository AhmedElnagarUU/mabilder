// A customer places an order, in a store or on a landing page.
import { createHash } from "node:crypto";
import { normalizePhone } from "../../shared/phone";
import { getPageSale, type PageSale } from "../landing-pages/service";
import { notify } from "../notifications/service";
import { findOrderableProducts } from "../products/service";
import { formatMoney } from "../stores/money";
import { duplicateKeyFields } from "../stores/repository";
import { getOwnerStore, getPublishedStore, invalidFromZod, toInvalid, type InvalidResult } from "../stores/service";
import { deliveryFor, placesOf, type DeliveryTerms } from "../stores/shipping";
import type { Store, StoreCurrency, StoreLocale } from "../stores/types";
import { bookOf, takeNumber } from "./book";
import { priceOrder, quantitiesByProduct, type PricingProduct } from "./pricing";
import { countOrders, findOrderByRequest, insertOrder, removeOrder, type NewOrder } from "./repository";
import { putStockBack, takeStock, type Quantities } from "./stock";
import {
  ORDERS_PER_VISITOR_HOUR,
  placeOrderSchema,
  placePageOrderSchema,
  type Order,
  type PlacedOrder,
  type PlaceOrderInput,
} from "./types";

const HOUR_MS = 60 * 60 * 1000;

export type PlaceOrderResult =
  | { ok: true; value: PlacedOrder }
  | { ok: false; code: "store_not_found" | "page_not_found" | "rate_limited" | "price_changed" }
  | { ok: false; code: "out_of_stock"; productIds: string[] }
  | InvalidResult;

type StockedProduct = PricingProduct & { stock: number };

// Where the customer orders. bookId is the order book the order is looked up and counted in.
type OrderPlace = {
  ownerId: string;
  bookId: string;
  store: Store | null;
  page?: { id: string; name: string };
  currency: StoreCurrency;
  delivery: DeliveryTerms;
  locale: StoreLocale;
  findProducts: (ids: string[]) => Promise<StockedProduct[]>;
};

type OrderDraft = Omit<NewOrder, "number" | "storeId">;

const rateLimited = { ok: false, code: "rate_limited" } as const;

function placed(order: PlacedOrder): PlaceOrderResult {
  return { ok: true, value: { number: order.number, total: order.total, currency: order.currency } };
}

// Raw IPs are never stored: only this hash, which cannot be reversed without the secret.
function hashVisitor(ip: string, bookId: string): string {
  const secret = process.env.INQUIRY_HASH_SECRET || process.env.BETTER_AUTH_SECRET || "";
  return createHash("sha256").update(`${ip}${bookId}${secret}`).digest("hex");
}

function countRecentOrders(bookId: string, visitorHash: string): Promise<number> {
  return countOrders({ storeId: bookId, visitorHash, createdAt: { $gte: new Date(Date.now() - HOUR_MS) } });
}

// A twin request with the same requestId may have taken the last stock: it is not "out of stock".
async function outOfStock(bookId: string, requestId: string, productIds: string[]): Promise<PlaceOrderResult> {
  const twin = await findOrderByRequest(bookId, requestId);
  return twin ? placed(twin) : { ok: false, code: "out_of_stock", productIds };
}

function findShortProducts(products: StockedProduct[], quantities: Quantities): string[] {
  const stock = new Map(products.map((product) => [product.id, product.stock]));
  return quantities.filter(([id, quantity]) => (stock.get(id) ?? 0) < quantity).map(([id]) => id);
}

// Reserves every product and saves the order, or leaves the stock as it was.
async function reserveAndSave(
  place: OrderPlace,
  draft: OrderDraft,
  quantities: Quantities,
): Promise<Order | { soldOutId: string }> {
  const stockPlace = { store: place.store, pageId: place.page?.id };
  const soldOutId = await takeStock(stockPlace, quantities);

  if (soldOutId) {
    return { soldOutId };
  }

  try {
    return await insertOrder({ ...draft, ...(await takeNumber(place.ownerId, place.store)) });
  } catch (error) {
    await putStockBack(stockPlace, quantities);
    throw error;
  }
}

async function saveOrder(place: OrderPlace, draft: OrderDraft, quantities: Quantities): Promise<PlaceOrderResult> {
  let order: Order | { soldOutId: string };

  try {
    order = await reserveAndSave(place, draft, quantities);
  } catch (error) {
    // A parallel request with the same requestId saved its order first.
    const twin = duplicateKeyFields(error)?.includes("requestId")
      ? await findOrderByRequest(place.bookId, draft.requestId)
      : null;

    if (twin) {
      return placed(twin);
    }

    throw error;
  }

  if ("soldOutId" in order) {
    return outOfStock(place.bookId, draft.requestId, [order.soldOutId]);
  }

  // Parallel orders can all pass the first limit check, so it is checked again after saving.
  if ((await countRecentOrders(place.bookId, draft.visitorHash)) > ORDERS_PER_VISITOR_HOUR) {
    await removeOrder(order.id);
    await putStockBack({ store: place.store, pageId: place.page?.id }, quantities);
    return rateLimited;
  }

  await notify(place.ownerId, "order_received", {
    number: order.number,
    customerName: order.customer.name,
    total: formatMoney(order.total, order.currency, place.locale),
  });

  return placed(order);
}

async function placeIn(place: OrderPlace, input: PlaceOrderInput, ip: string): Promise<PlaceOrderResult> {
  const { requestId, customer, items, expectedTotal, website } = input;

  // Bots that fill the honeypot get a normal-looking answer and nothing is stored.
  if (website.trim() !== "") {
    return placed({ number: 1, total: expectedTotal, currency: place.currency });
  }

  const existing = await findOrderByRequest(place.bookId, requestId);

  if (existing) {
    return placed(existing);
  }

  const phone = normalizePhone(customer.phone);

  if (!phone) {
    return toInvalid([{ path: "customer.phone", message: "Enter a valid phone number." }]);
  }

  const places = placesOf(place.delivery);
  const governorate = places?.find((name) => name === customer.governorate) ?? null;

  if (places && !governorate) {
    return toInvalid([{ path: "customer.governorate", message: "Choose a governorate the store delivers to." }]);
  }

  const visitorHash = hashVisitor(ip, place.bookId);

  if ((await countRecentOrders(place.bookId, visitorHash)) >= ORDERS_PER_VISITOR_HOUR) {
    return rateLimited;
  }

  const products = await place.findProducts(items.map((item) => item.productId));
  const priced = priceOrder(items, products, (subtotal) => deliveryFor(place.delivery, governorate, subtotal) ?? place.delivery.deliveryFee);

  if (!priced.ok) {
    return priced.code === "out_of_stock" ? outOfStock(place.bookId, requestId, priced.productIds) : priced;
  }

  if (priced.total !== expectedTotal) {
    return { ok: false, code: "price_changed" };
  }

  const quantities: Quantities = [...quantitiesByProduct(priced.items)];
  const short = findShortProducts(products, quantities);

  if (short.length > 0) {
    return outOfStock(place.bookId, requestId, short);
  }

  const draft: OrderDraft = {
    requestId,
    visitorHash,
    customer: { ...customer, governorate, phone },
    items: priced.items,
    subtotal: priced.subtotal,
    deliveryFee: priced.deliveryFee,
    total: priced.total,
    currency: place.currency,
    ...(place.page && { pageId: place.page.id, pageName: place.page.name }),
  };

  return saveOrder(place, draft, quantities);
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

  const place: OrderPlace = {
    ownerId: store.ownerId,
    bookId: store.id,
    store,
    currency: store.currency,
    delivery: store,
    locale: store.locale,
    findProducts: (ids) => findOrderableProducts(store.id, ids),
  };

  return placeIn(place, parsed.data, ip);
}

// A seller with a store keeps one order book, also for a page that is not linked to it.
async function toPagePlace({ ownerId, page, productId, product }: PageSale): Promise<OrderPlace> {
  const store = await getOwnerStore(ownerId);

  return {
    ownerId,
    bookId: bookOf(ownerId, store),
    store,
    page: { id: page.id, name: page.name },
    currency: page.currency,
    delivery: page,
    locale: page.locale,
    findProducts: async () => [{ id: productId, ...product }],
  };
}

// The form of a page has one product, so its fields have no place in a list.
function withoutItemPath(result: PlaceOrderResult): PlaceOrderResult {
  return !result.ok && result.code === "invalid_request"
    ? { ...result, errors: result.errors.map((issue) => ({ ...issue, path: issue.path.replace(/^items\.0\./, "") })) }
    : result;
}

export async function placePageOrder(slug: string, body: unknown, ip: string): Promise<PlaceOrderResult> {
  const sale = await getPageSale(slug);

  if (!sale) {
    return { ok: false, code: "page_not_found" };
  }

  const parsed = placePageOrderSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { size, quantity, ...input } = parsed.data;
  const items = [{ productId: sale.productId, size, quantity }];

  return withoutItemPath(await placeIn(await toPagePlace(sale), { ...input, items }, ip));
}
