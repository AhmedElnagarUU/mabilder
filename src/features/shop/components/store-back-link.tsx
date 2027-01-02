"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/shared/i18n/navigation";
import { WarmLink } from "@/shared/i18n/warm-link";
import { Icon } from "@/shared/ui/icon";
import { isInStore, storePath } from "../store-path";

// Phones have no side menu, so the pages inside My store need a way back to its list.
export function StoreBackLink() {
  const t = useTranslations("shop.nav");
  const pathname = usePathname();

  if (!isInStore(pathname) || pathname === storePath) {
    return null;
  }

  return (
    <WarmLink href={storePath} className="mt-3 -mb-4 inline-flex min-h-11 items-center gap-2 text-[15px] text-accent md:hidden">
      <Icon name="arrow" className="h-4 w-4 rotate-180 rtl:rotate-0" />
      {t("store")}
    </WarmLink>
  );
}
