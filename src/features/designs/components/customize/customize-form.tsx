"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { LookTextFields } from "@/features/shop/components/look-texts";
import { StylePicker } from "@/features/shop/components/style-picker";
import { chipClass, primaryButton, quietButton } from "@/features/shop/components/styles";
import { designFonts, type StoreDesign } from "@/features/stores/design";
import { readyDesigns } from "@/features/stores/ready-designs";
import type { Store, StoreStyle } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { checkOwnColors } from "../../check-colors";
import { finishedSection } from "../../own-sections";
import type { OwnContent } from "../../types";
import { Choices } from "./choices";
import { ColorTab } from "./color-tab";
import { LayoutTab } from "./layout-tab";
import { LivePreview } from "./live-preview";
import { SectionTab } from "./section-tab";
import { useWorkingDraft } from "./use-working-draft";

const tabs = ["look", "colors", "fonts", "layout", "sections", "words"] as const;
type Tab = (typeof tabs)[number];

type Props = { store: Store; products: PublicProduct[]; current: OwnContent; unfinished: OwnContent | null };

// The preview shows the sections that are filled in.
function withFinishedSections(content: OwnContent): OwnContent {
  const sections = content.design.sections.map(finishedSection).filter((section) => section !== null);
  return { ...content, design: { ...content.design, sections } };
}

function TabBar({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  const t = useTranslations("shop.customize.tabs");

  return (
    <div role="group" aria-label={t("label")} className="flex gap-2 overflow-x-auto py-2 [scrollbar-width:none] md:flex-wrap">
      {tabs.map((name) => (
        <button key={name} type="button" aria-pressed={name === tab} onClick={() => onChange(name)} className={`${chipClass(name === tab)} shrink-0`}>
          {t(name)}
        </button>
      ))}
    </div>
  );
}

export function CustomizeForm({ store, products, current, unfinished }: Props) {
  const t = useTranslations("shop.customize");
  const common = useTranslations("shop.common");
  const router = useRouter();
  const [content, setContentState] = useState(unfinished ?? current);
  const [inUse, setInUse] = useState(current);
  const [style, setStyle] = useState<StoreStyle>(store.style);
  const [tab, setTab] = useState<Tab>("look");
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const part = useRef<number | null>(null);

  const { design } = content;
  const shown = withFinishedSections(content);
  const unfinishedSections = shown.design.sections.length < design.sections.length;
  const colorIssue = checkOwnColors(design.palette)[0]?.code;
  const changed = JSON.stringify(content) !== JSON.stringify(inUse);
  const { previewPath, failure, apply } = useWorkingDraft(colorIssue ? null : shown, frame, part);

  function setContent(changes: Partial<OwnContent>, changedPart?: number): void {
    part.current = changedPart ?? null;
    setApplied(false);
    setContentState((before) => ({ ...before, ...changes }));
  }

  // changedPart counts the first screen as 0; unfinished sections before it are not on the preview.
  function setDesign(changes: Partial<StoreDesign>, changedPart?: number): void {
    const next = { ...design, ...changes };
    const hidden = next.sections.slice(0, Math.max(0, (changedPart ?? 0) - 1)).filter((section) => !finishedSection(section)).length;

    setContent({ design: next }, changedPart === undefined ? undefined : changedPart - hidden);
  }

  function startFromStyle(next: StoreStyle): void {
    setStyle(next);
    setDesign(readyDesigns[next].design, 0);
  }

  function reset(): void {
    setAskReset(false);
    setStyle(store.style);
    setContent(inUse, 0);
  }

  async function putOnStore(): Promise<void> {
    setBusy(true);

    if (await apply()) {
      setInUse(content);
      setApplied(true);
      router.refresh();
    }

    setBusy(false);
  }

  return (
    <div className="[--preview-height:38svh] [--preview-zoom:0.5] md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-8 md:[--preview-height:min(72svh,680px)] md:[--preview-zoom:0.8]">
      <div className="sticky top-0 z-20 -mx-4 flex gap-3 bg-canvas/85 px-4 pt-2 backdrop-blur-xl sm:-mx-6 sm:px-6 md:top-4 md:order-2 md:mx-0 md:flex-col md:bg-transparent md:px-0 md:pt-0 md:backdrop-blur-none">
        <LivePreview path={previewPath} frame={frame} />
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 md:w-[312px]">
          <button type="button" disabled={busy || !changed || unfinishedSections || Boolean(colorIssue)} onClick={() => void putOnStore()} className={`${primaryButton} w-full px-3! max-md:h-auto! max-md:min-h-14 max-md:whitespace-normal`}>
            {busy ? common("saving") : t("use")}
          </button>
          <p aria-live="polite" className={`text-center text-[14px] ${applied ? "text-ok" : "text-muted"}`}>
            {applied ? t("applied") : t(unfinishedSections ? "finishFirst" : changed ? "notShown" : "same")}
          </p>
          {previewPath ? (
            <a href={previewPath} target="_blank" rel="noopener noreferrer" className={`${quietButton} w-full px-2!`}>
              {t("seeLarge")}
            </a>
          ) : null}
          {changed ? (
            <button type="button" disabled={busy} onClick={() => setAskReset(true)} className={`${quietButton} w-full px-2!`}>
              {t("reset")}
            </button>
          ) : null}
        </div>
      </div>

      <div className="min-w-0 md:order-1">
        <div className="sticky top-[calc(var(--preview-height)+0.5rem)] z-20 -mx-4 bg-canvas/85 px-4 backdrop-blur-xl sm:-mx-6 sm:px-6 md:static md:mx-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
          <TabBar tab={tab} onChange={setTab} />
        </div>
        <div className="space-y-6 pt-3">
          <ErrorMessage code={failure} />
          {colorIssue ? (
            <p role="alert" className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-[15px] text-danger">
              {t(`colorIssues.${colorIssue}`)}
            </p>
          ) : null}
          {tab === "look" ? (
            <>
              <p className="text-[15px] text-soft">{t(unfinished ? "resumed" : "lookHint")}</p>
              <StylePicker value={style} category={store.category} storeName={store.name} onChange={startFromStyle} />
            </>
          ) : null}
          {tab === "colors" ? <ColorTab palette={design.palette} onChange={(palette) => setDesign({ palette })} /> : null}
          {tab === "fonts" ? <Choices name="fonts" options={designFonts} value={design.fonts} onChange={(fonts) => setDesign({ fonts }, 0)} /> : null}
          {tab === "layout" ? <LayoutTab design={design} products={products} set={setDesign} /> : null}
          {tab === "sections" ? <SectionTab sections={design.sections} products={products} set={setDesign} /> : null}
          {tab === "words" ? (
            <LookTextFields
              values={{ ...content, coverUrl: content.coverUrl ?? "" }}
              category={store.category}
              set={(key, value) => setContent({ [key]: key === "coverUrl" ? value || null : value }, 0)}
            />
          ) : null}
        </div>
      </div>

      {askReset ? (
        <ConfirmDialog
          title={t("resetTitle")}
          description={t("resetBody")}
          confirmLabel={t("reset")}
          cancelLabel={common("cancel")}
          onConfirm={reset}
          onCancel={() => setAskReset(false)}
        />
      ) : null}
    </div>
  );
}
