"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Icon } from "@/shared/ui/icon";
import { panel, quietButton, secondaryButton } from "./styles";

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
    <div className="grid gap-2 sm:grid-cols-2">
      <Link href="/shop/customize" className={`${secondaryButton} w-full`}>
        <Icon name="brush" className="h-5 w-5" />
        {t("customize")}
      </Link>
      <Link href="/shop/designs" className={`${secondaryButton} w-full`}>
        {t("pageTitle")}
      </Link>
    </div>
  );
}
