// What the seller and the customers see of a saved page.
import type { Product } from "../products/types";
import { readyShipping } from "../stores/shipping";
import { storeState } from "../stores/state";
import { storeUrl } from "../stores/store-url";
import type { Store } from "../stores/types";
import { pagePreviewUrl, pageUrl } from "./page-url";
import type { SavedPage } from "./repository";
import type { LandingPage, MissingPart, PageProduct, PublicPage } from "./types";

// What a linked page reads live from the store. Both are null for a page that is not linked.
export type StoreSide = { store: Store | null; product: Product | null };

const noProduct: PageProduct = { name: "", description: "", price: 0, oldPrice: null, stock: 0, sizes: [], photos: [] };

export function productOf(page: SavedPage, { product }: StoreSide): PageProduct {
  if (page.productId === null) {
    return { ...page.product, stock: page.stock };
  }

  if (!product) {
    return noProduct;
  }

  const { name, description, price, oldPrice, stock, sizes, photos } = product;
  return { name, description, price, oldPrice, stock, sizes, photos };
}

function sellingTerms(page: SavedPage, { store }: StoreSide): Pick<LandingPage, "currency" | "whatsapp" | "deliveryFee" | "shipping"> {
  if (page.productId !== null && store) {
    const { currency, whatsapp, deliveryFee, shipping } = store;
    return { currency, whatsapp, deliveryFee, shipping };
  }

  // A page of its own has one price.
  const { currency, whatsapp, deliveryFee } = page;
  return { currency, whatsapp, deliveryFee, shipping: readyShipping };
}

// A product the seller hid in the store cannot be bought, so it counts as gone.
export function missingPartsOf(page: SavedPage, side: StoreSide): MissingPart[] {
  const hero = page.sections.find((section) => section.type === "hero");
  const headline: MissingPart[] = hero?.headline ? [] : ["headline"];

  if (page.productId !== null) {
    return side.product?.active ? headline : [...headline, "product_gone"];
  }

  return [
    ...headline,
    ...(page.product.name ? [] : ["product_name" as const]),
    ...(page.product.price > 0 ? [] : ["price" as const]),
    ...(page.product.photos.length > 0 ? [] : ["photo" as const]),
    ...(page.whatsapp ? [] : ["whatsapp" as const]),
  ];
}

export function toLandingPage(page: SavedPage, side: StoreSide): LandingPage {
  return {
    id: page.id,
    slug: page.slug,
    url: pageUrl(page.slug),
    previewUrl: pagePreviewUrl(page.previewKey),
    name: page.name,
    template: page.template,
    theme: page.theme,
    accent: page.accent,
    locale: page.locale,
    published: page.published,
    linked: page.productId !== null,
    productId: page.productId,
    product: productOf(page, side),
    ...sellingTerms(page, side),
    showWhatsapp: page.showWhatsapp,
    sections: page.sections,
    pixels: page.pixels,
    missing: missingPartsOf(page, side),
    canUndo: page.previous !== null,
    version: page.version,
    createdAt: page.createdAt,
    updatedAt: page.updatedAt,
  };
}

// Fields are listed one by one, so a new field is never published by accident.
export function toPublicPage(page: SavedPage, side: StoreSide): PublicPage {
  const { stock, ...product } = productOf(page, side);
  const { currency, whatsapp, deliveryFee, shipping } = sellingTerms(page, side);
  const store = page.productId !== null && side.store && storeState(side.store) === "open" ? side.store : null;

  return {
    id: page.id,
    slug: page.slug,
    url: pageUrl(page.slug),
    name: page.name,
    template: page.template,
    theme: page.theme,
    accent: page.accent,
    locale: page.locale,
    currency,
    deliveryFee,
    shipping,
    showWhatsapp: page.showWhatsapp,
    sections: page.sections,
    pixels: page.pixels,
    product: { ...product, soldOut: stock === 0 },
    whatsapp: whatsapp ?? "",
    store: store && { name: store.name, url: storeUrl(store.slug), logoUrl: store.logo?.url ?? null },
  };
}
