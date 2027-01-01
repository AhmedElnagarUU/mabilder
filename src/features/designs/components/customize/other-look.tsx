"use client";

import { useTranslations } from "next-intl";
import { SidePanel } from "@/features/shop/components/side-panel";
import { primaryButton, secondaryButton } from "@/features/shop/components/styles";

// The look of the store was changed somewhere else since the work in this browser began.
export function OtherLook({ onContinue, onStartNew }: { onContinue: () => void; onStartNew: () => void }) {
  const t = useTranslations("shop.customize.otherLook");

  return (
    <SidePanel title={t("title")} closeLabel={t("continue")} onClose={onContinue}>
      <div className="space-y-4">
        <p className="text-base text-soft">{t("body")}</p>
        <button type="button" onClick={onContinue} className={`${primaryButton} w-full`}>
          {t("continue")}
        </button>
        <button type="button" onClick={onStartNew} className={`${secondaryButton} w-full`}>
          {t("startNew")}
        </button>
      </div>
    </SidePanel>
  );
}
