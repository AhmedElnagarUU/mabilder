"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Icon } from "@/shared/ui/icon";
import { panel, primaryButton, quietButton, secondaryButton } from "./styles";

// Shown instead of the style and colour pickers while the store uses its own design.
export function DesignInUse({ name, busy, onLeave }: { name: string; busy: boolean; onLeave: () => Promise<void> }) {
  const t = useTranslations("shop.settings");
  const [asked, setAsked] = useState(false);

  return (
    <div className={`${panel} space-y-2`}>
      <p className="text-[15px] break-words text-ink">{t.rich("designInUse", { name: () => <bdi>{name}</bdi> })}</p>
      <button type="button" disabled={busy} onClick={() => setAsked(true)} className={`${quietButton} w-full`}>
        {t("leaveDesign")}
      </button>
      {asked ? (
        <ConfirmDialog
          title={t("leaveDesignTitle")}
          description={t("leaveDesignBody")}
          confirmLabel={t("leaveDesign")}
          cancelLabel={t("cancel")}
          onConfirm={() => void onLeave().then(() => setAsked(false))}
          onCancel={() => setAsked(false)}
          busy={busy}
        />
      ) : null}
    </div>
  );
}

export function DesignsLink() {
  const t = useTranslations("shop.designs");

  return (
    <div className="space-y-3">
      <Link href="/shop/customize" className={`${primaryButton} w-full gap-2`}>
        <Icon name="brush" className="h-4 w-4" />
        {t("customize")}
      </Link>
      <Link href="/shop/designs" className={`${secondaryButton} w-full`}>
        {t("pageTitle")}
      </Link>
    </div>
  );
}
