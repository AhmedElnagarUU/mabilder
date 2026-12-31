"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { WhatsappIcon } from "@/features/storefront/components/icons";
import { useStoreSave } from "../use-store-save";
import { ErrorMessage } from "./error-message";
import { panel } from "./styles";
import { Toggle } from "./toggle";

// The extras a store can show or hide. A switch saves at once.
export function FeatureList({ showWhatsapp, whatsapp }: { showWhatsapp: boolean; whatsapp: string }) {
  const t = useTranslations("shop.features");
  const { busy, error, save } = useStoreSave();
  const [shown, setShown] = useState(showWhatsapp);

  async function change(next: boolean): Promise<void> {
    const updated = await save({ showWhatsapp: next });

    if (updated) {
      setShown(updated.showWhatsapp);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-[15px] text-muted">{t("subtitle")}</p>
      <section className={`${panel} flex items-start gap-4`}>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#1faa53] text-white">
          <WhatsappIcon />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <Toggle
            label={t("whatsapp")}
            // Isolated, so that the number keeps its order inside Arabic text.
            hint={shown ? t("whatsappOn", { phone: `\u2066${whatsapp}\u2069` }) : t("whatsappOff")}
            checked={shown}
            disabled={busy}
            onChange={(next) => void change(next)}
          />
          <ErrorMessage code={error} />
        </div>
      </section>
    </div>
  );
}
