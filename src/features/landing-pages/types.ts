import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";
import { normalizePhone } from "../../shared/phone";
import { pixelsSchema, type StorePixels } from "../stores/marketing";
import type { StoreShipping } from "../stores/shipping";
import { MAX_MONEY, slugSchema, storeCurrencies, storeLocales, type StoreCurrency, type StoreLocale } from "../stores/types";

// Drafts count too.
export const MAX_PAGES = 5;

export const pageTemplates = ["quick-offer", "beauty", "gadget", "fashion", "home-kitchen", "story"] as const;
export const pageThemes = ["sand", "ink", "rose", "forest", "sky", "sunset"] as const;
export type PageTemplate = (typeof pageTemplates)[number];
export type PageTheme = (typeof pageThemes)[number];

const text = (max: number) => z.string().trim().max(max).default("");
const words = (max: number) => z.string().trim().min(1).max(max);
const photo = z.string().trim().max(2000).refine(isSafeImageUrl, "Use an http(s) image URL.");
const hidden = z.boolean().default(false);

// A page has each part at most once. A part without words is not shown to customers.
export const pageSectionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("hero"), headline: text(90), text: text(240), badge: text(40) }).strict(),
  z.object({ type: z.literal("benefits"), hidden, title: text(80), items: z.array(z.object({ title: words(80), text: text(240) }).strict()).max(6).default([]) }).strict(),
  z.object({ type: z.literal("gallery"), hidden, title: text(80) }).strict(),
  z.object({ type: z.literal("specs"), hidden, title: text(80), items: z.array(z.object({ label: words(60), value: words(120) }).strict()).max(12).default([]) }).strict(),
  z.object({ type: z.literal("steps"), hidden, title: text(80), items: z.array(z.object({ title: words(80), text: text(240) }).strict()).max(5).default([]) }).strict(),
  z.object({ type: z.literal("story"), hidden, title: text(80), text: text(1500), photo: photo.nullable().default(null) }).strict(),
  // Real customers only, written by the seller. Never filled in by a template.
  z.object({ type: z.literal("reviews"), hidden, title: text(80), items: z.array(z.object({ name: words(60), text: words(400), rating: z.number().int().min(1).max(5) }).strict()).max(10).default([]) }).strict(),
  z.object({ type: z.literal("faq"), hidden, title: text(80), items: z.array(z.object({ question: words(160), answer: words(600) }).strict()).max(10).default([]) }).strict(),
  z.object({ type: z.literal("order"), title: text(80), note: text(240) }).strict(),
]);

export type PageSection = z.infer<typeof pageSectionSchema>;
export type PageSectionType = PageSection["type"];

export const pageSectionsSchema = z
  .array(pageSectionSchema)
  .refine((sections) => new Set(sections.map((section) => section.type)).size === sections.length, "Each part can be used once.")
  .refine((sections) => sections[0]?.type === "hero" && sections.some((section) => section.type === "order"), "The first part is hero, and the order form must stay.");

const phoneSchema = z.string().trim().transform((value, context) => {
  const phone = normalizePhone(value);

  if (!phone) {
    context.addIssue({ code: "custom", message: "Enter a valid phone number." });
    return z.NEVER;
  }

  return phone;
});

// The product of a page that is not linked to the store. Money is in minor units, as everywhere.
export const pageProductSchema = z
  .object({
    name: z.string().trim().max(120).default(""),
    description: z.string().trim().max(3000).default(""),
    price: z.number().int().min(0).max(MAX_MONEY).default(0),
    oldPrice: z.number().int().min(1).max(MAX_MONEY).nullable().default(null),
    stock: z.number().int().min(0).max(100_000).default(0),
    sizes: z.array(z.string().trim().min(1).max(20)).max(15).default([]),
    photos: z.array(photo).max(8).default([]),
  })
  .strict()
  .refine((product) => product.oldPrice === null || product.oldPrice > product.price, {
    path: ["oldPrice"],
    message: "The old price must be higher than the price.",
  })
  .refine((product) => new Set(product.sizes).size === product.sizes.length, { path: ["sizes"], message: "Each size can be listed once." });

export type PageProduct = z.infer<typeof pageProductSchema>;

const settings = {
  name: z.string().trim().min(2).max(60),
  theme: z.enum(pageThemes),
  locale: z.enum(storeLocales),
};

// productId: linked to the store. Without it the page has its own product, empty at first.
export const createPageSchema = z
  .object({
    ...settings,
    theme: settings.theme.optional(),
    template: z.enum(pageTemplates),
    productId: z.string().min(1).max(40).optional(),
    product: pageProductSchema.optional(),
  })
  .strict()
  .refine((page) => !(page.productId && page.product), { path: ["product"], message: "Send productId or product, not both." });

// Only what changes. version is the one the editor opened, so nobody overwrites newer work.
export const updatePageSchema = z
  .object({
    ...settings,
    template: z.enum(pageTemplates),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i).nullable(),
    slug: slugSchema,
    sections: pageSectionsSchema,
    pixels: pixelsSchema,
    showWhatsapp: z.boolean(),
    published: z.boolean(),
    // These four are used only while the page is not linked.
    product: pageProductSchema,
    currency: z.enum(storeCurrencies),
    whatsapp: phoneSchema.nullable(),
    deliveryFee: z.number().int().min(0).max(MAX_MONEY),
  })
  .partial()
  .extend({ version: z.number().int().min(1) })
  .strict();

export const linkPageSchema = z.discriminatedUnion("linked", [
  z.object({ linked: z.literal(true), productId: z.string().min(1).max(40), version: z.number().int().min(1) }).strict(),
  z.object({ linked: z.literal(false), version: z.number().int().min(1) }).strict(),
]);

export type CreatePageInput = z.infer<typeof createPageSchema>;
export type UpdatePageInput = z.infer<typeof updatePageSchema>;

// What must be there before a page can be published.
export const missingParts = ["headline", "product_name", "price", "photo", "whatsapp", "product_gone"] as const;
export type MissingPart = (typeof missingParts)[number];

// What the seller sees.
export type LandingPage = {
  id: string;
  slug: string;
  url: string;
  previewUrl: string;
  name: string;
  template: PageTemplate;
  theme: PageTheme;
  accent: string | null;
  locale: StoreLocale;
  published: boolean;
  // Linked: product, currency, whatsapp, deliveryFee and shipping below are the store's, and productId is set.
  linked: boolean;
  productId: string | null;
  product: PageProduct;
  currency: StoreCurrency;
  whatsapp: string | null;
  deliveryFee: number;
  shipping: StoreShipping;
  showWhatsapp: boolean;
  sections: PageSection[];
  pixels: StorePixels;
  missing: MissingPart[];
  // True when there is an earlier version to go back to.
  canUndo: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
};

// What customers may see: whether it can be bought, never how many are left.
export type PublicPage = Pick<
  LandingPage,
  "id" | "slug" | "url" | "name" | "template" | "theme" | "accent" | "locale" | "currency" | "deliveryFee" | "shipping" | "showWhatsapp" | "sections" | "pixels"
> & {
  product: Omit<PageProduct, "stock"> & { soldOut: boolean };
  whatsapp: string;
  // Only for a linked page whose store is open.
  store: { name: string; url: string; logoUrl: string | null } | null;
};

