// What search engines and advertising platforms need to know about a store.
import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";
import { pixelPatterns, type PixelName } from "./pixels";

export { noPixels, pixelNames, pixelPatterns, type PixelName, type StorePixels } from "./pixels";

function pixelIdSchema(name: PixelName) {
  return z.string().trim().regex(pixelPatterns[name], "This is not a valid ID.").nullable();
}

export const pixelsSchema = z
  .object({
    meta: pixelIdSchema("meta"),
    tiktok: pixelIdSchema("tiktok"),
    snapchat: pixelIdSchema("snapchat"),
    ga4: pixelIdSchema("ga4"),
    clarity: pixelIdSchema("clarity"),
  })
  .partial()
  .strict();

// Empty text means: the store writes it from its own name and products.
export const seoSchema = z
  .object({
    title: z.string().trim().max(70),
    description: z.string().trim().max(170),
    shareImageUrl: z.string().trim().max(2000).refine(isSafeImageUrl, "Use an http(s) image URL.").nullable(),
    googleVerification: z.string().trim().regex(/^[A-Za-z0-9_-]{20,100}$/, "This is not a valid code.").nullable(),
  })
  .partial()
  .strict();

export type StoreSeo = Required<z.infer<typeof seoSchema>>;

export const emptySeo: StoreSeo = { title: "", description: "", shareImageUrl: null, googleVerification: null };
