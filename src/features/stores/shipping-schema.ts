// The rules of saved delivery prices. Apart from shipping.ts, which the store's browser code uses without zod.
import { z } from "zod";
import { MAX_MONEY } from "./max-money";
import { deliveryTimes, governorates, readyShipping, type StoreShipping } from "./shipping";

const moneySchema = z.number().int().min(0).max(MAX_MONEY);

export const storeShippingSchema = z
  .object({
    byPlace: z.boolean(),
    prices: z.partialRecord(z.enum(governorates), moneySchema.nullable()),
    freeFrom: moneySchema.min(1).nullable(),
    days: z.enum(deliveryTimes).nullable(),
  })
  .strict()
  .refine(({ byPlace, prices }) => !byPlace || governorates.some((place) => prices[place] !== null), {
    path: ["prices"],
    message: "Deliver to at least one governorate.",
  });

// Stores saved before this existed have one price.
export function toShipping(saved: unknown): StoreShipping {
  return storeShippingSchema.safeParse(saved).data ?? readyShipping;
}
