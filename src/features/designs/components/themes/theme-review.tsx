"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import type { StoreStyle } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import type { Device } from "../customize/store-frame";
import { useWide } from "../customize/use-wide";
import { themeExamplePath, themePreviewPath, themeUsedPath } from "../../theme-choice";
import { ReviewBar } from "./review-bar";
import { ThemeFrame } from "./theme-frame";
import { useApplyTheme } from "./use-apply-theme";

// A theme on the whole screen, in a tab of its own: the example first, or the seller's own store in it.
export function ThemeReview({ style, inUse }: { style: StoreStyle; inUse: boolean }) {
  const t = useTranslations("shop.themes");
  const name = useTranslations("shop.styles")(`${style}.name`);
  const locale = useLocale() === "ar" ? "ar" : "en";
  const router = useRouter();
  const wide = useWide();
  const { busy, failure, apply } = useApplyTheme();
  const [mine, setMine] = useState(false);
  const [chosen, setChosen] = useState<Device | null>(null);
  const [asking, setAsking] = useState(false);
  const device = chosen ?? (wide ? "computer" : "phone");

  async function confirm(): Promise<void> {
    const applied = await apply(style);
    setAsking(false);

    if (applied) {
      router.push(themeUsedPath(style, applied.beforeId));
    }
  }

  return (
    <main className="fixed inset-0 overflow-hidden bg-canvas text-ink">
      <h1 className="sr-only">{name}</h1>
      <ThemeFrame key={`${mine}`} path={mine ? themePreviewPath(style) : themeExamplePath(style, locale)} title={name} device={device} wide={wide} />
      {failure ? (
        <div className="absolute inset-x-3 top-3 z-10 mx-auto max-w-md rounded-xl bg-surface">
          <ErrorMessage code={failure} />
        </div>
      ) : null}
      <ReviewBar mine={mine} onMine={setMine} device={device} onDevice={setChosen} inUse={inUse} onUse={() => setAsking(true)} />
      {asking ? (
        <ConfirmDialog
          title={t("askTitle", { name })}
          description={t("askBody")}
          confirmLabel={t("useTheme")}
          cancelLabel={t("cancel")}
          onConfirm={() => void confirm()}
          onCancel={() => setAsking(false)}
          busy={busy}
        />
      ) : null}
    </main>
  );
}
