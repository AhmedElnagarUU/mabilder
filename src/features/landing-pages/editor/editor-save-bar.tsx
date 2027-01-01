"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { SaveBar } from "@/features/shop/components/save-bar";
import { primaryButton, secondaryButton } from "@/features/shop/components/styles";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Icon } from "@/shared/ui/icon";
import { MissingList } from "./missing-list";
import { missingField } from "./page-draft";
import { PageError } from "./page-error";
import { ShareButtons } from "./share-buttons";
import type { PageEditorState } from "./use-page-editor";

// Someone, or another tab, saved this page after it was opened here.
function ChangedElsewhere({ onReload, busy }: { onReload: () => void; busy: boolean }) {
  const t = useTranslations("shop.pages");

  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warn/25 bg-warn-soft px-4 py-3 text-[15px] text-ink">
      <p>{t("errors.page_changed")}</p>
      <button type="button" disabled={busy} onClick={onReload} className={secondaryButton}>
        {t("editor.reload")}
      </button>
    </div>
  );
}

function Result({ editor, onOpen, onReload }: { editor: PageEditorState; onOpen: (field: string) => void; onReload: () => void }) {
  const t = useTranslations("shop.pages.editor");
  const { page, problem, done, busy } = editor;

  if (problem?.code === "page_changed") {
    return <ChangedElsewhere busy={busy} onReload={onReload} />;
  }

  if (problem?.code === "not_ready") {
    return <MissingList missing={problem.missing} onOpen={(part) => onOpen(missingField[part])} />;
  }

  if (problem) {
    return <PageError code={problem.code} />;
  }

  return (
    <>
      <p role="status" className="text-center text-[15px] text-ok empty:hidden">
        {done ? t(`done.${done}`) : ""}
      </p>
      {done === "published" ? (
        <div className="flex flex-wrap justify-center gap-2">
          <ShareButtons url={page.url} name={page.product.name || page.name} />
        </div>
      ) : null}
    </>
  );
}

type Asking = "undo" | "reload" | null;

export function EditorSaveBar({ editor, onOpen }: { editor: PageEditorState; onOpen: (field: string) => void }) {
  const t = useTranslations("shop.pages.editor");
  const common = useTranslations("shop.common");
  const { page, busy, dirty, save, hide, undo, reload } = editor;
  const [asking, setAsking] = useState<Asking>(null);

  async function confirm(): Promise<void> {
    await (asking === "undo" ? undo() : reload());
    setAsking(null);
  }

  return (
    <>
      <SaveBar>
        <div className="max-h-[45dvh] space-y-2 overflow-y-auto empty:hidden">
          <Result editor={editor} onOpen={onOpen} onReload={() => (dirty ? setAsking("reload") : void reload())} />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label={t("undo")}
            title={t("undo")}
            disabled={busy || !page.canUndo}
            onClick={() => setAsking("undo")}
            className={`${secondaryButton} w-[52px] shrink-0 px-0!`}
          >
            <Icon name="undo" className="h-5 w-5 rtl:-scale-x-100" />
          </button>
          <button type="button" disabled={busy || !dirty} onClick={() => void save()} className={`${page.published ? primaryButton : secondaryButton} min-w-0 flex-1 px-3!`}>
            {busy ? common("saving") : common("save")}
          </button>
          {page.published ? (
            <button type="button" disabled={busy} onClick={() => void hide()} className={`${secondaryButton} min-w-0 flex-1 px-3!`}>
              {t("hide")}
            </button>
          ) : (
            <button type="button" disabled={busy} onClick={() => void save(true)} className={`${primaryButton} min-w-0 flex-1 px-3!`}>
              {t("publish")}
            </button>
          )}
        </div>
      </SaveBar>
      {/* Outside the bar: its blur would keep the dialog inside it. */}
      {asking ? (
        <ConfirmDialog
          busy={busy}
          title={t(`ask.${asking}.title`)}
          description={`${t(`ask.${asking}.body`)}${asking === "undo" && dirty ? ` ${t("ask.undo.unsaved")}` : ""}`}
          confirmLabel={t(`ask.${asking}.confirm`)}
          cancelLabel={common("cancel")}
          onCancel={() => setAsking(null)}
          onConfirm={() => void confirm()}
        />
      ) : null}
    </>
  );
}
