// What the editor holds: prices and numbers stay text while the seller types. Pure.
import { readPixelId } from "../../shop/pixel-id";
import { parseCount } from "../../shop/product-draft";
import { pixelNames, type PixelName } from "../../stores/marketing";
import { moneyToInput, parseMoney } from "../../stores/money";
import type { StoreCurrency } from "../../stores/types";
import { updatePageSchema, type LandingPage, type MissingPart, type PublicPage, type UpdatePageInput } from "../types";
import { withFinishedItems, withoutEmptyItems } from "./sections";

export type ProductText = {
  name: string;
  description: string;
  price: string;
  oldPrice: string;
  stock: string;
  sizes: string[];
  photos: string[];
};

export type PageDraft = Pick<
  LandingPage,
  "name" | "slug" | "locale" | "template" | "theme" | "accent" | "showWhatsapp" | "currency" | "sections"
> & {
  product: ProductText;
  whatsapp: string;
  deliveryFee: string;
  pixels: Record<PixelName, string>;
};

export type PageChanges = Omit<UpdatePageInput, "version">;

// Text that is not a number becomes this, so that it is reported and not silently dropped.
const unreadable = -1;

export function toPageDraft(page: LandingPage): PageDraft {
  const { name, slug, locale, template, theme, accent, showWhatsapp, currency, sections, product } = page;

  return {
    name, slug, locale, template, theme, accent, showWhatsapp, currency, sections,
    product: {
      name: product.name,
      description: product.description,
      price: product.price ? moneyToInput(product.price, currency) : "",
      oldPrice: product.oldPrice ? moneyToInput(product.oldPrice, currency) : "",
      stock: String(product.stock),
      sizes: product.sizes,
      photos: product.photos,
    },
    whatsapp: page.whatsapp ?? "",
    deliveryFee: moneyToInput(page.deliveryFee, currency),
    pixels: Object.fromEntries(pixelNames.map((pixel) => [pixel, page.pixels[pixel] ?? ""])) as Record<PixelName, string>,
  };
}

function readMoney(text: string, currency: StoreCurrency): number {
  return text.trim() ? (parseMoney(text, currency) ?? unreadable) : 0;
}

function readProduct(product: ProductText, currency: StoreCurrency) {
  return {
    ...product,
    price: readMoney(product.price, currency),
    oldPrice: product.oldPrice.trim() ? readMoney(product.oldPrice, currency) : null,
    stock: product.stock.trim() ? (parseCount(product.stock) ?? unreadable) : 0,
  };
}

function readPixels(pixels: PageDraft["pixels"]) {
  return Object.fromEntries(
    pixelNames.map((name) => {
      const id = readPixelId(name, pixels[name]);
      return [name, id === undefined ? pixels[name] : id];
    }),
  );
}

// The whole page as the server takes it. A linked page leaves out what comes from the store.
function toInput(draft: PageDraft, linked: boolean): Record<string, unknown> {
  const { name, slug, locale, template, theme, accent, showWhatsapp, currency } = draft;
  const own = {
    product: readProduct(draft.product, currency),
    currency,
    whatsapp: draft.whatsapp.trim() || null,
    deliveryFee: readMoney(draft.deliveryFee, currency),
  };

  return {
    name, slug, locale, template, theme, accent, showWhatsapp,
    sections: withoutEmptyItems(draft.sections),
    pixels: readPixels(draft.pixels),
    ...(linked ? {} : own),
  };
}

function changedInput(page: LandingPage, draft: PageDraft): Record<string, unknown> {
  const saved = toInput(toPageDraft(page), page.linked);
  const next = toInput(draft, page.linked);

  return Object.fromEntries(Object.entries(next).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(saved[key])));
}

export function hasChanges(page: LandingPage, draft: PageDraft): boolean {
  return Object.keys(changedInput(page, draft)).length > 0;
}

// "sections.2.items.0.title" is shown at that part, "product.photos.1" at the photos.
export function toDraftField(path: string, sections: PageDraft["sections"]): string {
  const [first, second] = path.split(".");

  if (first === "sections") {
    return `sections.${sections[Number(second)]?.type ?? "hero"}`;
  }

  return (first === "product" || first === "pixels") && second ? `${first}.${second}` : first;
}

// Only what the seller changed, checked with the same rules as the server.
export function readPageDraft(
  page: LandingPage,
  draft: PageDraft,
): { ok: true; changes: PageChanges } | { ok: false; fields: string[] } {
  const result = updatePageSchema.safeParse({ ...changedInput(page, draft), version: page.version });

  if (!result.success) {
    return { ok: false, fields: result.error.issues.map((issue) => toDraftField(issue.path.join("."), draft.sections)) };
  }

  const changes: PageChanges & { version?: number } = { ...result.data };
  delete changes.version;
  return { ok: true, changes };
}

// The page as customers would see it now, with the unsaved words.
export function toPreviewPage(page: LandingPage, draft: PageDraft, store: PublicPage["store"]): PublicPage {
  const typed = readProduct(draft.product, draft.currency);
  const oldPrice = typed.oldPrice !== null && typed.oldPrice > Math.max(typed.price, 0) ? typed.oldPrice : null;
  const { stock, ...product } = page.linked ? page.product : { ...typed, price: Math.max(typed.price, 0), oldPrice };

  return {
    id: page.id,
    slug: page.slug,
    url: page.url,
    name: draft.name,
    template: draft.template,
    theme: draft.theme,
    accent: draft.accent,
    locale: draft.locale,
    currency: page.linked ? page.currency : draft.currency,
    deliveryFee: page.linked ? page.deliveryFee : Math.max(readMoney(draft.deliveryFee, draft.currency), 0),
    shipping: page.shipping,
    showWhatsapp: draft.showWhatsapp,
    sections: withFinishedItems(draft.sections),
    pixels: page.pixels,
    product: { ...product, soldOut: stock <= 0 },
    whatsapp: (page.linked ? page.whatsapp : draft.whatsapp) ?? "",
    store: page.linked ? store : null,
  };
}

export const groups = ["product", "parts", "look", "order", "link", "address", "pixels"] as const;
export type Group = (typeof groups)[number];

// Which group of the form holds a field.
export function groupOf(field: string): Group {
  const first = field.split(".")[0];

  if (first === "product" || first === "pixels" || first === "link") {
    return first;
  }

  if (first === "sections") {
    return "parts";
  }

  return first === "name" || first === "slug" || first === "locale" ? "address" : first === "template" || first === "theme" || first === "accent" ? "look" : "order";
}

export const missingField: Record<MissingPart, string> = {
  headline: "sections.hero",
  product_name: "product.name",
  price: "product.price",
  photo: "product.photos",
  whatsapp: "whatsapp",
  product_gone: "link",
};
