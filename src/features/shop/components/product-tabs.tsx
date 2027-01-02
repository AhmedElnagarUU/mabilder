"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/shared/i18n/navigation";
import { WarmLink } from "@/shared/i18n/warm-link";
import { categoriesPath, productsPath } from "../store-path";

const tabs = [
  { key: "products", href: productsPath },
  { key: "categories", href: categoriesPath },
] as const;

// The phone menu has no room for Categories, so it stands beside Products. Wide screens have both in the side menu.
export function ProductTabs() {
  const t = useTranslations("shop.nav");
  const pathname = usePathname();

  return (
    <nav aria-label={t("products")} className="mb-4 grid grid-cols-2 gap-1 rounded-full border border-line p-1 md:hidden">
      {tabs.map(({ key, href }) => (
        <WarmLink
          key={key}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={`grid min-h-11 place-items-center rounded-full text-base font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
            pathname === href ? "bg-accent text-on-accent" : "text-soft"
          }`}
        >
          {t(key)}
        </WarmLink>
      ))}
    </nav>
  );
}
