"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { LocalTime } from "@/features/shop/components/local-time";
import { panel, primaryButton, secondaryButton } from "@/features/shop/components/styles";
import { sendRequest, type ErrorCode } from "@/features/shop/request";
import { useRouter } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Icon } from "@/shared/ui/icon";
import type { DraftSummary } from "../types";

type Action = "apply" | "delete";

function DraftRow({ draft, onAsk }: { draft: DraftSummary; onAsk: (action: Action) => void }) {
  const t = useTranslations("shop.designs");
  const styles = useTranslations("shop.styles");

  return (
    <li className={`${panel} space-y-3`}>
      <div>
        <p className="font-medium break-words text-ink">
          {draft.beforeName ? t.rich("before", { name: () => <bdi>{draft.beforeName}</bdi> }) : <bdi>{draft.style ? styles(`${draft.style}.name`) : draft.name}</bdi>}
          {draft.inUse ? <span className="ms-2 text-[14px] text-ok">{t("inUse")}</span> : null}
        </p>
        {draft.idea ? (
          <p dir="auto" className="mt-1 text-[15px] break-words text-soft">
            {draft.idea}
          </p>
        ) : null}
        <p className="mt-1 text-[14px] text-muted">
          <LocalTime value={draft.createdAt} />
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <a href={draft.previewPath} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} w-full sm:w-auto`}>
          {t("see")}
        </a>
        {draft.inUse ? null : (
          <button type="button" onClick={() => onAsk("apply")} className={`${primaryButton} w-full sm:w-auto`}>
            {t("use")}
          </button>
        )}
        <button type="button" onClick={() => onAsk("delete")} className={buttonClass("danger", "md", "min-h-11 w-full sm:ms-auto sm:w-auto")}>
          <Icon name="trash" className="h-4 w-4" />
          {t("delete")}
        </button>
      </div>
    </li>
  );
}

export function DraftList({ drafts }: { drafts: DraftSummary[] }) {
  const t = useTranslations("shop.designs");
  const router = useRouter();
  const [asked, setAsked] = useState<{ draft: DraftSummary; action: Action } | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ErrorCode | null>(null);
  const [applied, setApplied] = useState(false);

  async function run(draft: DraftSummary, action: Action): Promise<void> {
    setBusy(true);
    setFailure(null);
    setApplied(false);
    const path = `/api/designs/${encodeURIComponent(draft.id)}`;
    const result = await sendRequest(action === "apply" ? `${path}/apply` : path, action === "apply" ? "POST" : "DELETE");

    // A draft that is already gone needs no message when deleting.
    if (!result.ok && !(action === "delete" && result.code === "draft_not_found")) {
      setFailure(result.code);
    } else {
      setApplied(action === "apply");
    }

    router.refresh();
    setAsked(null);
    setBusy(false);
  }

  return (
    <div className="space-y-3">
      <ErrorMessage code={failure} />
      <p aria-live="polite" className="text-[15px] text-ok empty:hidden">
        {applied ? t("applied") : ""}
      </p>
      <ul className="space-y-3">
        {drafts.map((draft) => (
          <DraftRow key={draft.id} draft={draft} onAsk={(action) => setAsked({ draft, action })} />
        ))}
      </ul>
      {asked ? (
        <ConfirmDialog
          title={t(`${asked.action}Title`)}
          description={t(`${asked.action}Body`)}
          confirmLabel={t(asked.action === "apply" ? "use" : "delete")}
          cancelLabel={t("cancel")}
          onConfirm={() => void run(asked.draft, asked.action)}
          onCancel={() => setAsked(null)}
          busy={busy}
          danger={asked.action === "delete"}
        />
      ) : null}
    </div>
  );
}
