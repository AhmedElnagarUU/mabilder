"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/shared/i18n/navigation";
import { Icon } from "@/shared/ui/icon";
import { isCurrent, navItems } from "./nav-items";

export function BottomNav({ newOrders }: { newOrders: number }) {
  const t = useTranslations("shop.nav");
  const pathname = usePathname();

  return (
    <nav
      aria-label={t("label")}
      className="glass-strong fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid h-[4.5rem] max-w-lg grid-cols-5">
        {navItems.map((item) => {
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
                  <span className="-mt-7 grid h-14 w-14 place-items-center rounded-full bg-accent text-[#04211f] shadow-[0_10px_30px_-8px_rgba(94,234,212,0.6)]">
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
