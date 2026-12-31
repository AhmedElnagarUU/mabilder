"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import type { ErrorCode } from "../request";

export function ErrorMessage({ code }: { code: ErrorCode | null }) {
  const t = useTranslations("shop.errors");

  if (!code) {
    return null;
  }

  return (
    <div role="alert" className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-[15px] text-danger">
      <p>{t(code)}</p>
      {code === "subscription_required" ? (
        <Link href="/billing" className="inline-flex min-h-11 items-center font-medium underline">
          {t("goToPlan")}
        </Link>
      ) : null}
    </div>
  );
}
