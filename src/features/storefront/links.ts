import { storeBasePath } from "../stores/store-url";

export function storeHref(slug: string, path = ""): string {
  return `${storeBasePath(slug)}${path}` || "/";
}

export function categoryPath(slug: string): string {
  return `/c/${encodeURIComponent(slug)}`;
}

// base is set in a preview, so its links stay inside the preview.
export function pageHref(slug: string, base: string | undefined, path = ""): string {
  return base ? `${base}${path}` : storeHref(slug, path);
}

export function whatsappUrl(phone: string, message?: string): string {
  const url = `https://wa.me/${phone.replace(/\D/g, "")}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}

export function discountPercent(price: number, oldPrice: number | null): number {
  return oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;
}
