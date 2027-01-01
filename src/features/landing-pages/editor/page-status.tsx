"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/shared/ui/badge";
import { Icon } from "@/shared/ui/icon";
import type { LandingPage } from "../types";
import { ShareButtons, smallButton } from "./share-buttons";

export function PageBadges({ page }: { page: LandingPage }) {
  const t = useTranslations("shop.pages");

  return (
    <>
      <Badge tone={page.published ? "success" : "neutral"} className="text-[13px]!">
        {t(page.published ? "published" : "draft")}
      </Badge>
      {page.linked ? (
        <Badge tone="info" className="text-[13px]!">
          {t("linked")}
        </Badge>
      ) : null}
    </>
  );
}

// Customers' address when the page is published, a private one while it is a draft.
export function OpenPageLink({ page }: { page: LandingPage }) {
  const t = useTranslations("shop.pages");

  return (
    <a href={page.published ? page.url : page.previewUrl} target="_blank" rel="noopener noreferrer" className={smallButton}>
      <Icon name="external" className="h-4 w-4" />
      {t(page.published ? "open" : "preview")}
    </a>
  );
}

export function PageStatus({ page }: { page: LandingPage }) {
  const t = useTranslations("shop.pages");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <PageBadges page={page} />
        <span className="text-[15px] text-muted">{t(page.published ? "publishedHint" : "draftHint")}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <OpenPageLink page={page} />
        {page.published ? <ShareButtons url={page.url} name={page.product.name || page.name} /> : null}
      </div>
    </div>
  );
}
