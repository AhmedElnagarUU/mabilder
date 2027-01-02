// The pages a store links to from its menus: the same list in the header, in the phone menu and at the foot.
import type { PublicStore } from "../stores/types";
import { categoryPath, pageHref, whatsappUrl } from "./links";

export type StoreLink = { href: string; label: string };
export type CategoryLink = StoreLink & { photoUrl: string };

export const productsPath = "/products";

export function categoryLinks(store: PublicStore, base?: string): CategoryLink[] {
  return store.categories.map(({ name, slug, photoUrl }) => ({ href: pageHref(store.slug, base, categoryPath(slug)), label: name, photoUrl }));
}

export function pageLinks(store: PublicStore, place: "inMenu" | "inFooter", base?: string): StoreLink[] {
  return store.pages.filter((page) => page[place]).map(({ slug, title }) => ({ href: pageHref(store.slug, base, `/${encodeURIComponent(slug)}`), label: title }));
}

// Where the button of a page leads: nothing, WhatsApp, a category that customers see, or all products.
export function buttonHref(store: PublicStore, opens: string, base?: string): string | null {
  if (!opens || opens === "whatsapp") {
    return opens ? whatsappUrl(store.whatsapp) : null;
  }

  const category = store.categories.find(({ slug }) => opens === `c/${slug}`);
  return pageHref(store.slug, base, category ? categoryPath(category.slug) : productsPath);
}
