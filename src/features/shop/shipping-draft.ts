import { moneyToInput, parseMoney } from "../stores/money";
import { governorates, type DeliveryTime, type Governorate, type StoreShipping } from "../stores/shipping";
import type { Store, StoreCurrency, UpdateStoreInput } from "../stores/types";

type PlaceDraft = { on: boolean; price: string };

export type ShippingDraft = {
  byPlace: boolean;
  deliveryFee: string;
  places: Record<Governorate, PlaceDraft>;
  isFree: boolean;
  freeFrom: string;
  days: DeliveryTime | null;
};

// A governorate without a price of its own starts with the price everywhere.
export function toShippingDraft({ deliveryFee, shipping, currency }: Pick<Store, "deliveryFee" | "shipping" | "currency">): ShippingDraft {
  const places = governorates.map((name) => {
    const price = shipping.prices[name];
    return [name, { on: price !== null, price: moneyToInput(price ?? deliveryFee, currency) }];
  });

  return {
    byPlace: shipping.byPlace && currency === "EGP",
    deliveryFee: moneyToInput(deliveryFee, currency),
    places: Object.fromEntries(places) as ShippingDraft["places"],
    isFree: shipping.freeFrom !== null,
    freeFrom: shipping.freeFrom === null ? "" : moneyToInput(shipping.freeFrom, currency),
    days: shipping.days,
  };
}

export function withPriceEverywhere(draft: ShippingDraft, price: string): ShippingDraft {
  const places = governorates.map((name) => [name, { ...draft.places[name], price }]);
  return { ...draft, places: Object.fromEntries(places) as ShippingDraft["places"] };
}

export function countPlaces(draft: ShippingDraft): number {
  return governorates.filter((name) => draft.places[name].on).length;
}

// What to save, or the fields that need the seller: a governorate, "deliveryFee", "freeFrom" or "places" when all are off.
export function readShippingDraft(
  draft: ShippingDraft,
  currency: StoreCurrency,
): { ok: true; changes: Pick<UpdateStoreInput, "deliveryFee" | "shipping"> } | { ok: false; fields: string[] } {
  const read = (text: string) => parseMoney(text.trim() || "0", currency);
  const deliveryFee = read(draft.deliveryFee);
  const freeFrom = draft.isFree ? read(draft.freeFrom) : null;
  const prices: StoreShipping["prices"] = {};
  const wrong: string[] = [];

  for (const name of governorates) {
    const { on, price } = draft.places[name];
    const amount = read(price);

    if (!on) {
      prices[name] = null;
    } else if (amount !== null) {
      prices[name] = amount;
    } else if (draft.byPlace) {
      wrong.push(name);
    }
  }

  if (!draft.byPlace && deliveryFee === null) {
    wrong.push("deliveryFee");
  }

  if (draft.byPlace && countPlaces(draft) === 0) {
    wrong.push("places");
  }

  if (draft.isFree && !freeFrom) {
    wrong.push("freeFrom");
  }

  return wrong.length > 0
    ? { ok: false, fields: wrong }
    : { ok: true, changes: { ...(deliveryFee !== null && { deliveryFee }), shipping: { byPlace: draft.byPlace, prices, freeFrom, days: draft.days } } };
}
