"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/shared/i18n/navigation";
import { crumbKey } from "../page-names";

// The name of the open page, in the header of wide screens.
export function PageCrumb() {
  const t = useTranslations();
  const pathname = usePathname();

  return <span className="text-ink">{t(crumbKey(pathname))}</span>;
}
