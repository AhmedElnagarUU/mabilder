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
