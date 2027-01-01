// Apart from marketing.ts, so that a customer's browser does not download zod.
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

export type StorePixels = Record<PixelName, string | null>;
export const noPixels: StorePixels = { meta: null, tiktok: null, snapchat: null, ga4: null, clarity: null };
