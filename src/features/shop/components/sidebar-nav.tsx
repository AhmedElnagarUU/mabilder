"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/shared/i18n/navigation";
import { SidebarLink } from "@/shared/ui/sidebar-link";
import { isCurrent, navItems } from "./nav-items";

export function SidebarNav({ newOrders }: { newOrders: number }) {
  const t = useTranslations("shop.nav");
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")} className="mt-2 flex flex-col items-center gap-0.5 min-[980px]:items-stretch">
      {navItems.map((item) => (
        <SidebarLink
          key={item.key}
          href={item.href}
          label={item.key === "add" ? t("addProduct") : t(item.key)}
          icon={item.icon}
          active={isCurrent(item.key, item.href, pathname)}
          badge={item.key === "orders" ? newOrders : 0}
        />
      ))}
      <SidebarLink href="/billing" label={t("plan")} icon="upgrade" gold />
    </nav>
  );
}
