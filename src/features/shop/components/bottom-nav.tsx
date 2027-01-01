"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/shared/i18n/navigation";
import { Icon } from "@/shared/ui/icon";
import { isInStore } from "../store-path";
import { isCurrent, navItems, storeNavItems } from "./nav-items";

function BottomItem({ href, label, current, children }: { href: string; label: string; current: boolean; children: ReactNode }) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={`flex h-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
          current ? "text-accent" : "text-muted"
        }`}
      >
        {children}
        <span className="max-w-full truncate">{label}</span>
      </Link>
    </li>
  );
}

function OrdersBadge({ count }: { count: number }) {
  const t = useTranslations("shop.nav");

  return (
    <span className="absolute -end-2.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-canvas">
      <span aria-hidden>{count > 99 ? "99+" : count}</span>
      <span className="sr-only">{t("newOrders", { count })}</span>
    </span>
  );
}

function MainItems({ pathname, newOrders }: { pathname: string; newOrders: number }) {
  const t = useTranslations("shop.nav");

  return navItems.map((item) => (
    <BottomItem key={item.key} href={item.href} label={t(item.key)} current={isCurrent(item.key, item.href, pathname)}>
      {item.key === "add" ? (
        <span className="-mt-7 grid h-14 w-14 place-items-center rounded-full bg-accent text-on-accent shadow-[0_10px_30px_-8px_rgba(227,201,160,0.6)]">
          <Icon name={item.icon} className="h-7 w-7" />
        </span>
      ) : (
        <span className="relative">
          <Icon name={item.icon} className="h-6 w-6" />
          {item.key === "orders" && newOrders > 0 ? <OrdersBadge count={newOrders} /> : null}
        </span>
      )}
    </BottomItem>
  ));
}

function StoreItems({ pathname }: { pathname: string }) {
  const t = useTranslations("shop.nav");

  return (
    <>
      <BottomItem href="/shop" label={t("back")} current={false}>
        <Icon name="arrow" className="h-6 w-6 rotate-180 rtl:rotate-0" />
      </BottomItem>
      {storeNavItems.map((item) => (
        <BottomItem key={item.key} href={item.href} label={t(item.key)} current={pathname === item.href}>
          <Icon name={item.icon} className="h-6 w-6" />
        </BottomItem>
      ))}
    </>
  );
}

// Inside My store the menu becomes the store's own, with a way back.
export function BottomNav({ newOrders }: { newOrders: number }) {
  const t = useTranslations("shop.nav");
  const pathname = usePathname();
  const inStore = isInStore(pathname);

  return (
    <nav
      aria-label={inStore ? t("store") : t("label")}
      className="glass-strong fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className={`mx-auto grid h-[4.5rem] max-w-lg ${inStore ? "grid-cols-6" : "grid-cols-5"}`}>
        {inStore ? <StoreItems pathname={pathname} /> : <MainItems pathname={pathname} newOrders={newOrders} />}
      </ul>
    </nav>
  );
}
