"use client";

import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { chipClass } from "@/features/shop/components/styles";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import type { LandingPage, PageSectionType, PublicPage } from "../types";
import { AddressGroup } from "./address-group";
import { EditorSaveBar } from "./editor-save-bar";
import { focusField } from "./focus-field";
import { GroupPanel } from "./group-panel";
import type { GroupProps } from "./group-props";
import { LinkGroup } from "./link-group";
import { LookGroup } from "./look-group";
import { OrderGroup } from "./order-group";
import { PageCanvas, type MessagesByLocale } from "./page-canvas";
import { groupOf, groups, toPreviewPage, type Group } from "./page-draft";
import { PageStatus } from "./page-status";
import { PartsGroup } from "./parts-group";
import { PixelsGroup } from "./pixels-group";
import type { StoreProducts } from "./product-choice";
import { ProductGroup } from "./product-group";
import { useFieldErrors } from "./use-field-errors";
import { useLeaveGuard } from "./use-leave-guard";
import { usePageEditor } from "./use-page-editor";

type View = { tab: "edit" | "preview"; open: Group[]; part: PageSectionType | null };

export function PageEditor({
  initialPage, store, products, messages,
}: {
  initialPage: LandingPage;
  // The seller's open store, as a linked page shows it.
  store: PublicPage["store"];
  products: StoreProducts;
  messages: MessagesByLocale;
}) {
  const t = useTranslations("shop.pages");
  const [view, setView] = useState<View>({ tab: "edit", open: ["product"], part: "hero" });
  const editor = usePageEditor(initialPage, (fields) => openField(fields[0]));
  const { page, draft, busy, problem, dirty, change } = editor;
  const guard = useLeaveGuard(dirty);
  const wrong = problem?.fields ?? [];
  const errorOf = useFieldErrors(wrong);

  // The field is on the page only once its group is open.
  function openField(field: string): void {
    const group = groupOf(field);

    flushSync(() =>
      setView((current) => ({
        tab: "edit",
        open: current.open.includes(group) ? current.open : [...current.open, group],
        part: group === "parts" ? (field.split(".")[1] as PageSectionType) : current.part,
      })),
    );
    focusField(field, group);
  }

  function toggle(group: Group): void {
    setView((current) => ({
      ...current,
      open: current.open.includes(group) ? current.open.filter((name) => name !== group) : [...current.open, group],
    }));
  }

  const props: GroupProps = { page, draft, busy, change, errorOf };
  const bodies: Record<Group, () => ReactNode> = {
    product: () => <ProductGroup {...props} />,
    parts: () => <PartsGroup {...props} openPart={view.part} onOpenPart={(part) => setView((current) => ({ ...current, part }))} />,
    look: () => <LookGroup {...props} messages={messages} />,
    order: () => <OrderGroup {...props} />,
    link: () => <LinkGroup page={page} store={products} busy={busy} onLink={editor.link} />,
    address: () => <AddressGroup {...props} />,
    pixels: () => <PixelsGroup {...props} />,
  };
  const only = (tab: View["tab"]) => (view.tab === tab ? "" : "max-[1099px]:hidden");

  return (
    <div className="space-y-4">
      <PageStatus page={page} />
      <div role="group" aria-label={t("editor.view")} className="flex gap-2 min-[1100px]:hidden">
        {(["edit", "preview"] as const).map((tab) => (
          <button key={tab} type="button" aria-pressed={view.tab === tab} onClick={() => setView({ ...view, tab })} className={`${chipClass(view.tab === tab)} flex-1`}>
            {t(`editor.${tab}`)}
          </button>
        ))}
      </div>
      <div className="grid gap-6 min-[1100px]:grid-cols-[minmax(0,1fr)_24rem]">
        <div className={`min-w-0 space-y-3 ${only("edit")}`}>
          {groups.map((group) => (
            <GroupPanel
              key={group}
              group={group}
              title={t(`groups.${group}`)}
              open={view.open.includes(group)}
              problem={wrong.some((field) => groupOf(field) === group) ? t("editor.checkGroup") : undefined}
              onToggle={() => toggle(group)}
            >
              {bodies[group]()}
            </GroupPanel>
          ))}
          <EditorSaveBar editor={editor} onOpen={openField} />
        </div>
        <section aria-label={t("editor.preview")} className={`min-w-0 ${only("preview")}`}>
          <div className="sticky top-4 mx-auto max-w-[390px]">
            <div className="h-[min(calc(100dvh-11rem),46rem)] overflow-y-auto overscroll-contain rounded-[2rem] border-4 border-white/15 min-[1100px]:h-[min(calc(100dvh-4rem),46rem)]">
              <PageCanvas page={toPreviewPage(page, draft, store)} messages={messages} mode="edit" />
            </div>
            <p className="mt-2 text-center text-[13px] text-muted">{t("editor.previewNote")}</p>
          </div>
        </section>
      </div>
      {guard.asking ? (
        <ConfirmDialog
          danger
          title={t("leave.title")}
          description={t("leave.body")}
          confirmLabel={t("leave.confirm")}
          cancelLabel={t("leave.stay")}
          onCancel={guard.stay}
          onConfirm={guard.leave}
        />
      ) : null}
    </div>
  );
}
