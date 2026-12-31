import type { IconName } from "@/shared/ui/icon";

export type NavKey = "home" | "orders" | "add" | "products" | "store";

export const navItems: { key: NavKey; href: string; icon: IconName }[] = [
  { key: "home", href: "/shop", icon: "home" },
  { key: "orders", href: "/shop/orders", icon: "receipt" },
  { key: "add", href: "/shop/products/new", icon: "plus" },
  { key: "products", href: "/shop/products", icon: "tag" },
  { key: "store", href: "/shop/settings", icon: "store" },
];

export function isCurrent(key: NavKey, href: string, pathname: string): boolean {
  if (key === "products") {
    return pathname.startsWith(href) && pathname !== "/shop/products/new";
  }

  return pathname === href;
}
