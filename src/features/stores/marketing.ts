// What search engines and advertising platforms need to know about a store.
import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";

// Only these shapes ever reach a script on the store page.
export const pixelPatterns = {
  meta: /^\d{15,16}$/,
  tiktok: /^[A-Z0-9]{20}$/,
  snapchat: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  ga4: /^G-[A-Z0-9]{6,12}$/,
  clarity: /^[a-z0-9]{8,12}$/,
} as const;

export type PixelName = keyof typeof pixelPatterns;
export const pixelNames = Object.keys(pixelPatterns) as PixelName[];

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

export type StorePixels = Record<PixelName, string | null>;
export type StoreSeo = Required<z.infer<typeof seoSchema>>;

export const noPixels: StorePixels = { meta: null, tiktok: null, snapchat: null, ga4: null, clarity: null };
export const emptySeo: StoreSeo = { title: "", description: "", shareImageUrl: null, googleVerification: null };
