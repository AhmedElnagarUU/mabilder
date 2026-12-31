"use client";

import { useTranslations } from "next-intl";
import type { AuthErrorKey } from "../errors";

export function FormError({ errorKey }: { errorKey: AuthErrorKey | null }) {
  const t = useTranslations("auth.errors");

  return errorKey ? (
    <p
      role="alert"
      className="rounded-2xl border border-danger/20 bg-danger-soft px-4 py-3 text-xs leading-5 text-danger"
    >
      {t(errorKey)}
    </p>
  ) : null;
}
