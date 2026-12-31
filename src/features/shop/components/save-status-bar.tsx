"use client";

import { useTranslations } from "next-intl";
import type { ErrorCode } from "../request";
import { ErrorMessage } from "./error-message";
import { SaveBar } from "./save-bar";
import { primaryButton } from "./styles";

export function SaveStatusBar({ busy, done, error }: { busy: boolean; done: boolean; error: ErrorCode | null }) {
  const t = useTranslations("shop.common");

  return (
    <SaveBar>
      <ErrorMessage code={error} />
      <p aria-live="polite" className="text-center text-[15px] text-ok empty:hidden">
        {done ? t("saved") : ""}
      </p>
      <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
        {busy ? t("saving") : t("save")}
      </button>
    </SaveBar>
  );
}
