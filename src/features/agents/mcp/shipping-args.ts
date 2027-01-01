// The delivery prices of a store as an agent reads and sends them, in normal money.
import { z } from "zod";
import { deliveryTimes, governorates, type StoreShipping } from "../../stores/shipping";
import type { Store } from "../../stores/types";
import { toMoney } from "./convert";
import { readPrice, ToolRefusal } from "./tool";

export const shippingArgs = z
  .object({
    by_governorate: z.boolean().describe("true: a price for each governorate of Egypt, only for a store in EGP. false: delivery_fee everywhere"),
    prices: z
      .partialRecord(z.enum(governorates), z.number().min(0).nullable())
      .describe("Only the governorates to change. null: the store does not deliver there. One that was never set costs delivery_fee"),
    free_from: z.number().positive().nullable().describe("Delivery is free when the products cost this much or more; null: never"),
    delivery_days: z.enum(deliveryTimes).nullable().describe("How long delivery takes, shown to customers; null shows nothing"),
  })
  .partial()
  .strict()
  .describe("Where the store delivers and for how much");

export function toShippingOutput({ shipping, currency }: Pick<Store, "shipping" | "currency">) {
  const prices = Object.entries(shipping.prices).map(([name, price]) => [name, price === null ? null : toMoney(price, currency)]);

  return {
    by_governorate: shipping.byPlace,
    prices: Object.fromEntries(prices) as Record<string, number | null>,
    free_from: shipping.freeFrom === null ? null : toMoney(shipping.freeFrom, currency),
    delivery_days: shipping.days,
  };
}

export function readShippingArgs({ shipping, currency }: Store, args: z.infer<typeof shippingArgs>): StoreShipping {
  if (args.by_governorate && currency !== "EGP") {
    throw new ToolRefusal("Prices for each governorate are only for a store in EGP. Set one price with delivery_fee.");
  }

  const prices = Object.entries(args.prices ?? {}).map(([name, price]) => [
    name,
    price === null ? null : readPrice(price, currency, `shipping.prices.${name}`),
  ]);

  return {
    byPlace: args.by_governorate ?? shipping.byPlace,
    prices: { ...shipping.prices, ...Object.fromEntries(prices) },
    freeFrom: args.free_from === undefined ? shipping.freeFrom : args.free_from && readPrice(args.free_from, currency, "shipping.free_from"),
    days: args.delivery_days === undefined ? shipping.days : args.delivery_days,
  };
}
