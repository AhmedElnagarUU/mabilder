import assert from "node:assert/strict";
import { test } from "node:test";
import { countPlaces, readShippingDraft, toShippingDraft, withPriceEverywhere } from "../../src/features/shop/shipping-draft";
import { deliveryFor, deliverySummary, governorates, placesOf, readyShipping, type DeliveryTerms } from "../../src/features/stores/shipping";
import { toShipping } from "../../src/features/stores/shipping-schema";

const one: DeliveryTerms = { deliveryFee: 5_000, currency: "EGP", shipping: readyShipping };
const byPlace: DeliveryTerms = { ...one, shipping: { byPlace: true, prices: { cairo: 4_000, aswan: null }, freeFrom: 90_000, days: "2-4" } };

test("a store saved before shipping existed has one price everywhere", () => {
  assert.deepEqual(toShipping(null), readyShipping);
  assert.equal(placesOf(one), null);
  assert.equal(deliveryFor(one, null, 10_000), 5_000);
  assert.deepEqual(deliverySummary(one), { text: "deliveryFee", fee: 5_000 });
  assert.deepEqual(deliverySummary({ ...one, deliveryFee: 0 }), { text: "freeDelivery" });
});

test("each governorate has its price, the price everywhere, or no delivery", () => {
  assert.equal(placesOf(byPlace)?.length, governorates.length - 1);
  assert.equal(deliveryFor(byPlace, "cairo", 10_000), 4_000);
  assert.equal(deliveryFor(byPlace, "giza", 10_000), 5_000);
  assert.equal(deliveryFor(byPlace, "aswan", 10_000), null);
  assert.equal(deliveryFor(byPlace, null, 10_000), null);
  assert.deepEqual(deliverySummary(byPlace), { text: "deliveryFrom", fee: 4_000 });
});

test("a big order is free, except where the store does not deliver", () => {
  assert.equal(deliveryFor(byPlace, "cairo", 89_999), 4_000);
  assert.equal(deliveryFor(byPlace, "cairo", 90_000), 0);
  assert.equal(deliveryFor(byPlace, null, 90_000), 0);
  assert.equal(deliveryFor(byPlace, "aswan", 90_000), null);
});

test("governorates are only for a store in EGP", () => {
  assert.equal(placesOf({ ...byPlace, currency: "SAR" }), null);
  assert.equal(deliveryFor({ ...byPlace, currency: "SAR" }, null, 10_000), 5_000);
});

test("the shipping form reads and sends the same prices, and names what is wrong", () => {
  const draft = toShippingDraft(byPlace);
  assert.equal(countPlaces(draft), governorates.length - 1);
  assert.deepEqual(draft.places.giza, { on: true, price: "50" });

  const read = readShippingDraft(withPriceEverywhere(draft, "60"), "EGP");
  assert.ok(read.ok);
  assert.deepEqual([read.changes.shipping?.prices.cairo, read.changes.shipping?.prices.aswan, read.changes.shipping?.freeFrom], [6_000, null, 90_000]);

  const wrong = { ...draft, freeFrom: "", places: { ...draft.places, suez: { on: true, price: "x" } } };
  assert.deepEqual(readShippingDraft(wrong, "EGP"), { ok: false, fields: ["suez", "freeFrom"] });
  // A price that is out of sight does not stop the save.
  assert.equal(readShippingDraft({ ...wrong, byPlace: false, isFree: false }, "EGP").ok, true);

  const none = Object.fromEntries(governorates.map((name) => [name, { on: false, price: "50" }])) as typeof draft.places;
  assert.deepEqual(readShippingDraft({ ...draft, places: none }, "EGP"), { ok: false, fields: ["places"] });
});
