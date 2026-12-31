"use client";

import { useTranslations } from "next-intl";

// A client component: not-found receives no params, so the language comes from the layout's provider.
export function NotFoundMessage() {
  const t = useTranslations("storefront.notFound");

  return (
    <div className="s-empty">
      <h1 className="s-page-title">{t("title")}</h1>
      <p className="text-muted">{t("text")}</p>
    </div>
  );
}
