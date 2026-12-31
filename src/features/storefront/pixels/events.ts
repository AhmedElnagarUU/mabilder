// One store event, told to each platform in its own standard names. No customer data ever.
import { moneyToInput } from "../../stores/money";
import type { PixelName } from "../../stores/marketing";
import type { StoreCurrency } from "../../stores/types";

type ProductEventName = "view_product" | "add_to_cart" | "start_checkout";

// Amounts are in minor units of the store currency; ids are product ids.
export type StoreEvent =
  | { name: "page_view" }
  | { name: ProductEventName; amount: number; ids: string[] }
  | { name: "purchase"; amount: number; ids: string[]; orderNumber: number };

export type EventContext = { storeId: string; currency: StoreCurrency };

export type PlatformCalls = Partial<Record<PixelName, unknown[]>>;

const eventNames = {
  view_product: { meta: "ViewContent", tiktok: "ViewContent", snapchat: "VIEW_CONTENT", ga4: "view_item" },
  add_to_cart: { meta: "AddToCart", tiktok: "AddToCart", snapchat: "ADD_CART", ga4: "add_to_cart" },
  start_checkout: { meta: "InitiateCheckout", tiktok: "InitiateCheckout", snapchat: "START_CHECKOUT", ga4: "begin_checkout" },
  purchase: { meta: "Purchase", tiktok: "Purchase", snapchat: "PURCHASE", ga4: "purchase" },
} as const;

export function purchaseId(storeId: string, orderNumber: number): string {
  return `${storeId}-${orderNumber}`;
}

// TikTok, GA4 and Clarity follow in-app navigation by themselves, so only Meta and Snapchat are told.
const pageViewCalls: PlatformCalls = { meta: ["track", "PageView"], snapchat: ["track", "PAGE_VIEW"] };

export function platformCalls(event: StoreEvent, { storeId, currency }: EventContext): PlatformCalls {
  if (event.name === "page_view") {
    return pageViewCalls;
  }

  const names = eventNames[event.name];
  const value = Number(moneyToInput(event.amount, currency));
  const { ids } = event;
  const id = event.name === "purchase" ? purchaseId(storeId, event.orderNumber) : null;

  const meta = { value, currency, content_ids: ids, content_type: "product" };
  const tiktok = { value, currency, contents: ids.map((content_id) => ({ content_id, content_type: "product" })) };
  const snapchat = { price: value, currency, item_ids: ids, ...(id && { transaction_id: id, client_dedup_id: id }) };
  const ga4 = { value, currency, items: ids.map((item_id) => ({ item_id })), ...(id && { transaction_id: id }) };

  return {
    meta: ["track", names.meta, meta, ...(id ? [{ eventID: id }] : [])],
    tiktok: ["track", names.tiktok, tiktok, ...(id ? [{ event_id: id }] : [])],
    snapchat: ["track", names.snapchat, snapchat],
    ga4: ["event", names.ga4, ga4],
    clarity: ["event", event.name],
  };
}
