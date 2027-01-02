"use client";

import { Fragment } from "react";
import { useTranslations } from "next-intl";
import { AgentMenuLink } from "@/features/agents/components/agent-link";
import { usePathname } from "@/shared/i18n/navigation";
import { SidebarLink } from "@/shared/ui/sidebar-link";
import { freshPaths } from "../page-names";
import { categoriesPath, generalPath, isInCategories, isInStore, storePath } from "../store-path";
import { isCurrent, navItems, storeNavItems } from "./nav-items";
import { useNewOrders } from "./new-orders";

function StoreMenu({ pathname }: { pathname: string }) {
  const t = useTranslations("shop.nav");

  return (
    <div role="group" aria-label={t("store")} className="flex flex-col gap-0.5 min-[980px]:ms-[19px] min-[980px]:border-s min-[980px]:border-line-soft min-[980px]:ps-2">
      {storeNavItems.map((item) => (
        <SidebarLink key={item.key} href={item.href} label={t(item.key)} icon={item.icon} active={pathname === item.href || pathname.startsWith(`${item.href}/`)} />
      ))}
    </div>
  );
}

export function SidebarNav({ agentConnected }: { agentConnected: boolean }) {
  const t = useTranslations("shop.nav");
  const pages = useTranslations("shop.pages");
  const pathname = usePathname();
  const newOrders = useNewOrders();
  const inStore = isInStore(pathname);

  return (
    <nav aria-label={t("label")} className="scroll-gold -mx-2.5 mt-1 flex min-h-0 flex-1 flex-col items-center gap-0.5 overflow-y-auto overscroll-contain py-1 ps-2.5 pe-1 *:shrink-0 min-[980px]:-mx-[17px] min-[980px]:items-stretch min-[980px]:ps-[17px] min-[980px]:pe-[11px]">
      {navItems.map((item) => {
        const open = item.key === "store" && inStore;

        return (
          <Fragment key={item.key}>
            {/* The store menu opens beside it, so My store goes straight to the first page in it, which is then the marked one. */}
            <SidebarLink
              href={item.key === "store" ? generalPath : item.href}
              label={item.key === "add" ? t("addProduct") : t(item.key)}
              icon={item.icon}
              active={open ? pathname === storePath : isCurrent(item.key, item.href, pathname)}
              warm={!freshPaths.includes(item.href)}
              badge={item.key === "orders" ? newOrders : 0}
            />
            {item.key === "home" ? <AgentMenuLink connected={agentConnected} active={pathname === "/shop/agents"} /> : null}
            {open ? <StoreMenu pathname={pathname} /> : null}
            {/* Not in the phone menu, which is full: phones open them from Products, My store and the home page. */}
            {item.key === "products" ? (
              <>
                <SidebarLink href={categoriesPath} label={t("categories")} icon="folder" active={isInCategories(pathname)} />
                <SidebarLink href="/shop/customize" label={t("customize")} icon="brush" />
                <SidebarLink href="/shop/pages" label={pages("title")} icon="layers" active={pathname.startsWith("/shop/pages")} />
              </>
            ) : null}
          </Fragment>
        );
      })}
      <SidebarLink href="/billing" label={t("plan")} icon="upgrade" />
    </nav>
  );
}
