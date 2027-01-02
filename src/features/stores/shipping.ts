// What delivery costs: one price everywhere, or a price for each governorate of Egypt. Pure, and without zod: it is in the browser code of the store.
import type { StoreCurrency } from "./types";

export const governorates = [
  "cairo", "giza", "alexandria", "qalyubia", "sharqia", "dakahlia", "gharbia", "monufia", "beheira", "kafr_el_sheikh", "damietta",
  "port_said", "ismailia", "suez", "faiyum", "beni_suef", "minya", "asyut", "sohag", "qena", "luxor", "aswan", "red_sea",
  "new_valley", "matrouh", "north_sinai", "south_sinai",
] as const;
export const deliveryTimes = ["1-2", "2-4", "3-7"] as const;

export type Governorate = (typeof governorates)[number];
export type DeliveryTime = (typeof deliveryTimes)[number];

export type StoreShipping = {
  byPlace: boolean;
  // A price for a governorate, or null where the store does not deliver. One that is left out costs the price of the store.
  prices: Partial<Record<Governorate, number | null>>;
  // Delivery is free when the products cost this much or more.
  freeFrom: number | null;
  days: DeliveryTime | null;
};
// deliveryFee is the price everywhere, in minor units.
export type DeliveryTerms = { deliveryFee: number; currency: StoreCurrency; shipping: StoreShipping };

export const readyShipping: StoreShipping = { byPlace: false, prices: {}, freeFrom: null, days: null };

// The places a customer chooses from, or null when delivery costs the same everywhere. Governorates are Egypt's, so only for its currency.
export function placesOf({ currency, shipping }: Omit<DeliveryTerms, "deliveryFee">): Governorate[] | null {
  return shipping.byPlace && currency === "EGP" ? governorates.filter((place) => shipping.prices[place] !== null) : null;
}

function placePrice({ deliveryFee, shipping }: DeliveryTerms, place: Governorate): number {
  return shipping.prices[place] ?? deliveryFee;
}

// What one order pays. null: it depends on a place that is not chosen, or that the store does not deliver to.
export function deliveryFor(terms: DeliveryTerms, place: Governorate | null, subtotal: number): number | null {
  const places = placesOf(terms);

  if (places && place && !places.includes(place)) {
    return null;
  }

  if (terms.shipping.freeFrom !== null && subtotal >= terms.shipping.freeFrom) {
    return 0;
  }

  return places ? place && placePrice(terms, place) : terms.deliveryFee;
}

// What a page can say before the customer chose a place. The words are in storefront.info.
export function deliverySummary(terms: DeliveryTerms): { text: "freeDelivery" | "deliveryByPlace" } | { text: "deliveryFee" | "deliveryFrom"; fee: number } {
  const prices = placesOf(terms)?.map((place) => placePrice(terms, place)) ?? [terms.deliveryFee];
  const lowest = Math.min(...prices);

  if (prices.every((price) => price === lowest)) {
    return lowest === 0 ? { text: "freeDelivery" } : { text: "deliveryFee", fee: lowest };
  }

  return lowest === 0 ? { text: "deliveryByPlace" } : { text: "deliveryFrom", fee: lowest };
}

// places: null for everywhere, "others" for every governorate that no other row names.
export type DeliveryRow = { places: Governorate[] | "others" | null; fee: number };

// The prices as a short list: governorates with the same price share a row, and the cheapest comes first.
export function deliveryRows(terms: DeliveryTerms): DeliveryRow[] {
  const places = placesOf(terms);

  if (!places) {
    return [{ places: null, fee: terms.deliveryFee }];
  }

  const byPrice = new Map<number, Governorate[]>();

  for (const place of places) {
    const fee = placePrice(terms, place);
    byPrice.set(fee, [...(byPrice.get(fee) ?? []), place]);
  }

  const rows = [...byPrice].sort(([first], [second]) => first - second).map(([fee, named]) => ({ places: named, fee }));
  const largest = Math.max(...rows.map((row) => row.places.length));
  const common = rows.find((row) => row.places.length === largest);

  // "Others" would promise delivery to a governorate the store leaves out.
  if (places.length < governorates.length || rows.length < 2 || !common) {
    return rows;
  }

  return [...rows.filter((row) => row !== common), { places: "others", fee: common.fee }];
}
