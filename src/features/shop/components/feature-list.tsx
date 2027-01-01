"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { WhatsappIcon } from "@/features/storefront/components/icons";
import type { Store } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { Icon } from "@/shared/ui/icon";
import { useStoreSave } from "../use-store-save";
import { ErrorMessage } from "./error-message";
import { panel } from "./styles";
import { Toggle } from "./toggle";

type Shown = { showWhatsapp: boolean; showTopLine: boolean };

function shownOf(store: Pick<Store, "showWhatsapp" | "ending">): Shown {
  return { showWhatsapp: store.showWhatsapp, showTopLine: !store.ending.top.hidden };
}

function Feature({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <section className={`${panel} flex items-start gap-4`}>
      {icon}
      <div className="min-w-0 flex-1 space-y-2">{children}</div>
    </section>
  );
}

// The extras a store can show or hide. A switch saves at once.
export function FeatureList({ store }: { store: Pick<Store, "showWhatsapp" | "whatsapp" | "ending"> }) {
  const t = useTranslations("shop.features");
  const { busy, error, save } = useStoreSave();
  const [shown, setShown] = useState(() => shownOf(store));

  async function change(changes: Partial<Shown>): Promise<void> {
    const updated = await save(changes);

    if (updated) {
      setShown(shownOf(updated));
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-[15px] text-muted">{t("subtitle")}</p>
      <ErrorMessage code={error} />
      <Feature icon={<span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#1faa53] text-white"><WhatsappIcon /></span>}>
        <Toggle
          label={t("whatsapp")}
          // Isolated, so that the number keeps its order inside Arabic text.
          hint={shown.showWhatsapp ? t("whatsappOn", { phone: `\u2066${store.whatsapp}\u2069` }) : t("whatsappOff")}
          checked={shown.showWhatsapp}
          disabled={busy}
          onChange={(showWhatsapp) => void change({ showWhatsapp })}
        />
      </Feature>
      <Feature icon={<span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/[0.07] text-accent"><Icon name="top-line" className="h-6 w-6" /></span>}>
        <Toggle label={t("topLine")} hint={t(shown.showTopLine ? "topLineOn" : "topLineOff")} checked={shown.showTopLine} disabled={busy} onChange={(showTopLine) => void change({ showTopLine })} />
        <Link href="/shop/customize" className="inline-flex min-h-11 items-center text-base text-accent">
          {t("words")}
        </Link>
      </Feature>
    </div>
  );
}
