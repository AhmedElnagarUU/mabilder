"use client";

import { Fragment } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/shared/i18n/navigation";
import { SidebarLink } from "@/shared/ui/sidebar-link";
import { isInStore } from "../store-path";
import { isCurrent, navItems, storeNavItems } from "./nav-items";

function StoreMenu({ pathname }: { pathname: string }) {
  const t = useTranslations("shop.nav");

  return (
    <div role="group" aria-label={t("store")} className="flex flex-col gap-0.5 min-[980px]:ms-[19px] min-[980px]:border-s min-[980px]:border-line-soft min-[980px]:ps-2">
      {storeNavItems.map((item) => (
        <SidebarLink key={item.key} href={item.href} label={t(item.key)} icon={item.icon} active={pathname === item.href} />
      ))}
      {/* Not in the phone menu, which is full: phones open it from the look settings. */}
      <SidebarLink href="/shop/customize" label={t("customize")} icon="brush" />
    </div>
  );
}

export function SidebarNav({ newOrders }: { newOrders: number }) {
  const t = useTranslations("shop.nav");
  const pages = useTranslations("shop.pages");
  const pathname = usePathname();
  const inStore = isInStore(pathname);

  return (
    <nav aria-label={t("label")} className="mt-2 flex flex-col items-center gap-0.5 min-[980px]:items-stretch">
      {navItems.map((item) => {
        const open = item.key === "store" && inStore;

        return (
          <Fragment key={item.key}>
            {/* While the store menu is open, the page inside it is the marked one. */}
            <SidebarLink
              href={item.href}
              label={item.key === "add" ? t("addProduct") : t(item.key)}
              icon={item.icon}
              active={!open && isCurrent(item.key, item.href, pathname)}
              badge={item.key === "orders" ? newOrders : 0}
            />
            {open ? <StoreMenu pathname={pathname} /> : null}
            {/* Not in the phone menu, which is full: phones open it from the home page. */}
            {item.key === "products" ? (
              <SidebarLink href="/shop/pages" label={pages("title")} icon="layers" active={pathname.startsWith("/shop/pages")} />
            ) : null}
          </Fragment>
        );
      })}
      <SidebarLink href="/billing" label={t("plan")} icon="upgrade" />
    </nav>
  );
}
