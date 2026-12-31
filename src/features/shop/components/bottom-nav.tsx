"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/shared/i18n/navigation";
import { Icon, type IconName } from "@/shared/ui/icon";

type NavKey = "home" | "orders" | "add" | "products" | "store";

const items: { key: NavKey; href: string; icon: IconName }[] = [
  { key: "home", href: "/shop", icon: "home" },
  { key: "orders", href: "/shop/orders", icon: "receipt" },
  { key: "add", href: "/shop/products/new", icon: "plus" },
  { key: "products", href: "/shop/products", icon: "tag" },
  { key: "store", href: "/shop/settings", icon: "store" },
];

function isCurrent(key: NavKey, href: string, pathname: string): boolean {
  if (key === "products") {
    return pathname.startsWith(href) && pathname !== "/shop/products/new";
  }

  return pathname === href;
}

export function BottomNav({ newOrders }: { newOrders: number }) {
  const t = useTranslations("shop.nav");
  const pathname = usePathname();

  return (
    <nav
      aria-label={t("label")}
      className="glass-strong fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] min-[900px]:end-auto min-[900px]:top-0 min-[900px]:w-24 min-[900px]:pb-0"
    >
      <ul className="mx-auto grid h-[4.5rem] max-w-lg grid-cols-5 min-[900px]:flex min-[900px]:h-full min-[900px]:flex-col min-[900px]:justify-center min-[900px]:gap-4">
        {items.map((item) => {
          const current = isCurrent(item.key, item.href, pathname);
          const badge = item.key === "orders" ? newOrders : 0;

          return (
            <li key={item.key} className="min-w-0">
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`flex h-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                  current ? "text-accent" : "text-muted"
                }`}
              >
                {item.key === "add" ? (
                  <span className="-mt-7 grid h-14 w-14 place-items-center rounded-full bg-accent text-[#04211f] shadow-[0_10px_30px_-8px_rgba(94,234,212,0.6)] min-[900px]:mt-0">
                    <Icon name={item.icon} className="h-7 w-7" />
                  </span>
                ) : (
                  <span className="relative">
                    <Icon name={item.icon} className="h-6 w-6" />
                    {badge > 0 ? (
                      <span className="absolute -end-2.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-canvas">
                        <span aria-hidden>{badge > 99 ? "99+" : badge}</span>
                        <span className="sr-only">{t("newOrders", { count: badge })}</span>
                      </span>
                    ) : null}
                  </span>
                )}
                <span className="max-w-full truncate">{t(item.key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
