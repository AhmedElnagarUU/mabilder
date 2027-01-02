import type { IconName } from "@/shared/ui/icon";
import { generalPath, isInStore, shippingPath, storePagesPath, storePath, themesPath } from "../store-path";

export type NavKey = "home" | "orders" | "add" | "products" | "store";
export type StoreNavKey = "general" | "themes" | "pages" | "shipping" | "features" | "seo" | "pixels";

export const navItems: { key: NavKey; href: string; icon: IconName }[] = [
  { key: "home", href: "/shop", icon: "home" },
  { key: "orders", href: "/shop/orders", icon: "receipt" },
  { key: "add", href: "/shop/products/new", icon: "plus" },
  { key: "products", href: "/shop/products", icon: "tag" },
  { key: "store", href: storePath, icon: "store" },
];

// The pages inside My store: under it in the side menu, and listed on the page My store.
export const storeNavItems: { key: StoreNavKey; href: string; icon: IconName }[] = [
  { key: "general", href: generalPath, icon: "store" },
  { key: "themes", href: themesPath, icon: "grid" },
  { key: "pages", href: storePagesPath, icon: "document" },
  { key: "shipping", href: shippingPath, icon: "truck" },
  { key: "features", href: `${storePath}/features`, icon: "puzzle" },
  { key: "seo", href: `${storePath}/seo`, icon: "globe" },
  { key: "pixels", href: `${storePath}/pixels`, icon: "target" },
];

export function isCurrent(key: NavKey, href: string, pathname: string): boolean {
  if (key === "products") {
    return pathname.startsWith(href) && pathname !== "/shop/products/new";
  }

  if (key === "store") {
    return isInStore(pathname);
  }

  return pathname === href;
}
