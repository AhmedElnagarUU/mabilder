import { storeBasePath } from "../stores/store-url";

export function storeHref(slug: string, path = ""): string {
  return `${storeBasePath(slug)}${path}` || "/";
}

export function whatsappUrl(phone: string, message?: string): string {
  const url = `https://wa.me/${phone.replace(/\D/g, "")}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}

export function discountPercent(price: number, oldPrice: number | null): number {
  return oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;
}
