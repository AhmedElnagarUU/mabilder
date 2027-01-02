import { z } from "zod";
import { normalizePhone } from "../../shared/phone";
import { isSafeImageUrl } from "../../shared/html";
import type { StoreDesign } from "./design";
import type { StoreEnding } from "./ending";
import type { StoreLogo } from "./logo";
import { MAX_MONEY } from "./max-money";
import { storeCategories, type StoreCategory } from "./niches";
import { pixelsSchema, seoSchema, type StorePixels, type StoreSeo } from "./marketing";
import type { StoreShipping } from "./shipping";
import { storeShippingSchema } from "./shipping-schema";

export const storeCurrencies = ["EGP", "SAR", "AED", "KWD", "USD"] as const;
export const storeStyles = [
  "atelier", "linen", "studio", "noir", "oud", "pearl", "glow", "botanica", "blush", "nordic", "hearth", "market", "cocoa",
  "roast", "pulse", "circuit", "pop", "bloom", "paper", "paws",
  "solo", "shelf", "window", "gallery", "fresh", "festive", "night", "poster", "trail", "workshop",
] as const;
// Open stores keep these looks. New stores are not offered them.
export const retiredStyles: readonly (typeof storeStyles)[number][] = ["linen", "oud", "botanica", "cocoa", "bloom", "paper", "paws"];
export const offeredStyles = storeStyles.filter((style) => !retiredStyles.includes(style));
export const storeLocales = ["en", "ar"] as const;

export { storeCategories, type StoreCategory };
export type StoreCurrency = (typeof storeCurrencies)[number];
export type StoreStyle = (typeof storeStyles)[number];
export type StoreLocale = (typeof storeLocales)[number];

export { MAX_MONEY };

const phoneSchema = z.string().trim().transform((value, context) => {
  const phone = normalizePhone(value);

  if (!phone) {
    context.addIssue({ code: "custom", message: "Enter a valid phone number." });
    return z.NEVER;
  }

  return phone;
});

const imageUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(isSafeImageUrl, "Use an http(s) image URL.");

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(40)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use letters, numbers and single dashes.");

export const createStoreSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    category: z.enum(storeCategories),
    locale: z.enum(storeLocales),
    currency: z.enum(storeCurrencies),
    whatsapp: phoneSchema,
    style: z.enum(storeStyles),
  })
  .strict();

// Money is an integer in minor units of the store's currency.
export const updateStoreSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    category: z.enum(storeCategories),
    whatsapp: phoneSchema,
    style: z.enum(storeStyles),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i).nullable(),
    headline: z.string().trim().max(90),
    tagline: z.string().trim().max(200),
    coverUrl: imageUrlSchema.nullable(),
    deliveryFee: z.number().int().min(0).max(MAX_MONEY),
    shipping: storeShippingSchema,
    slug: slugSchema,
    published: z.boolean(),
    showWhatsapp: z.boolean(),
    // The line above the name of the store: ending.top, which also has its words.
    showTopLine: z.boolean(),
    seo: seoSchema,
    pixels: pixelsSchema,
  })
  .partial()
  .strict();

export type CreateStoreInput = z.infer<typeof createStoreSchema>;
export type UpdateStoreInput = z.infer<typeof updateStoreSchema>;

export type Store = {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  category: StoreCategory;
  locale: StoreLocale;
  currency: StoreCurrency;
  whatsapp: string;
  style: StoreStyle;
  accent: string | null;
  // Empty headline and tagline mean: the store shows the default text of its category.
  headline: string;
  tagline: string;
  coverUrl: string | null;
  // The price everywhere. shipping may have a price for each governorate instead.
  deliveryFee: number;
  shipping: StoreShipping;
  published: boolean;
  // Why BOCHKE closed the store, or null. The seller sees it and cannot open the store again.
  closedReason: string | null;
  // The round WhatsApp icon that stays on every store page.
  showWhatsapp: boolean;
  seo: StoreSeo;
  pixels: StorePixels;
  // null: the store uses its ready style.
  design: StoreDesign | null;
  // null: the store shows its name.
  logo: StoreLogo | null;
  // The top line, WhatsApp in the menu, the ordering help and the footer.
  ending: StoreEnding;
  createdAt: string;
};

// A group of products with a page of its own, /c/<slug>.
export type PublicCategory = {
  name: string;
  slug: string;
  photoUrl: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
};

// inMenu and inFooter: where the store links to it.
export type PublicPageLink = { slug: string; title: string; inMenu: boolean; inFooter: boolean };

// What customers may see. Never add ownerId here.
export type PublicStore = Omit<Store, "ownerId" | "createdAt" | "published" | "closedReason"> & {
  // In the seller's order. Only those with products to show.
  categories: PublicCategory[];
  // The pages with words that are open to customers: About us, Contact us and the like.
  pages: PublicPageLink[];
};
