"use client";

import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { isPageCode, type PageErrorCode } from "./page-request";

export function PageError({ code }: { code: PageErrorCode | null }) {
  const t = useTranslations("shop.pages.errors");

  if (!code || !isPageCode(code)) {
    return <ErrorMessage code={code} />;
  }

  return (
    <p role="alert" className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-[15px] text-danger">
      {t(code)}
    </p>
  );
}
