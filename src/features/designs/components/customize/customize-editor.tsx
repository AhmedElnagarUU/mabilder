"use client";

import { useCallback, useRef, useState, type ReactNode, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import type { StoreDesign } from "@/features/stores/design";
import { storeState } from "@/features/stores/state";
import { checkOwnColors } from "../../check-colors";
import type { CustomizeStart } from "../../customize";
import { sectionProblem, shownSection } from "../../own-sections";
import type { OwnContent } from "../../types";
import { ColorTool } from "./color-tool";
import { FirstScreenTool } from "./first-screen-tool";
import { LetterTool } from "./letter-tool";
import { LogoTool } from "./logo-tool";
import { PartTool, type PartView } from "./part-tool";
import { PublishSheet } from "./publish-sheet";
import { SettingsPanel } from "./settings-panel";
import { StoreFrame, type Device } from "./store-frame";
import { Toast, type ToastText } from "./toast";
import { ToolBar, type Tool } from "./tools";
import { TopBar } from "./top-bar";
import { useBox } from "./use-box";
import { useEditor } from "./use-editor";
import { usePreview } from "./use-preview";
import { useWide } from "./use-wide";
import { useWorkingDraft } from "./use-working-draft";

type View = { tool: Tool | null; parts: PartView };

const list: PartView = { page: "list", marked: null };

function withSections(content: OwnContent, sections: StoreDesign["sections"]): OwnContent {
  return { ...content, design: { ...content.design, sections } };
}

// Which part of the store the open settings belong to.
function partOf({ tool, parts }: View): string | null {
  if (tool === "parts") {
    if (parts.page === "info" || parts.page === "footer") {
      return parts.page;
    }

    const index = parts.page === "part" ? parts.index : parts.page === "list" ? parts.marked : null;
    return index === null ? null : String(index);
  }

  return tool === "logo" ? "logo" : tool === "first" ? "hero" : null;
}

export function CustomizeEditor({ store, storeUrl, products, current, unfinished, starters, defaults }: CustomizeStart & { storeUrl: string }) {
  const t = useTranslations("shop.customize");
  const wide = useWide();
  const { content, typing, change, undo, canUndo } = useEditor(unfinished ?? current);
  // What the store shows now: the published content, after a publish here too.
  const [live, setLive] = useState(current);
  const [view, setView] = useState<View>({ tool: null, parts: list });
  const [device, setDevice] = useState<Device>("phone");
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState<ToastText | null>(() =>
    unfinished ? { text: t("resumed"), action: t("startAgain"), onAction: () => change(current) } : null,
  );
  const endToast = useCallback(() => setToast(null), []);

  const { sections } = content.design;
  const sheet = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const opened = wide && !view.tool ? { ...view, tool: "colors" as const } : view;
  const covered = useCovered(sheet, bar, opened.tool !== null && !wide);

  const badColors = checkOwnColors(content.design.palette).length > 0;
  const shown = badColors ? null : withSections(content, sections.map((section) => shownSection(section, starters)));
  const part = partOf(opened);
  const partType = part && sections[Number(part)]?.type;
  const endPage = view.parts.page === "info" || view.parts.page === "footer" ? view.parts.page : null;
  const label = endPage && part === endPage ? t(`parts.names.${endPage}`) : part === "logo" ? t("tools.logo") : part === "hero" ? t("tools.first") : partType ? t(`parts.names.${partType}`) : "";

  const preview = usePreview({ part, label, covered }, (tapped) => {
    endToast();
    setView(
      tapped === "info" || tapped === "footer" ? { tool: "parts", parts: { page: tapped } } : tapped === "logo" ? { tool: "logo", parts: list } : tapped === "hero" ? { tool: "first", parts: list } : { tool: "parts", parts: { page: "part", index: Number(tapped) } },
    );
  });
  const { paths, failure, apply } = useWorkingDraft(shown, typing, preview.refresh);

  const changed = JSON.stringify(content) !== JSON.stringify(live);

  function edit(changes: Partial<OwnContent>, field?: string): void {
    endToast();
    change(changes, field);
  }

  function stepBack(): void {
    endToast();
    undo();
    // The part that was open may be somewhere else now.
    setView({ ...view, parts: list });
  }

  function openPublish(): void {
    const index = sections.findIndex((section) => sectionProblem(section, starters));

    if (badColors) {
      setView({ tool: "colors", parts: list });
    } else if (index >= 0) {
      setView({ tool: "parts", parts: { page: "part", index } });
    } else {
      setPublishing(true);
      return;
    }

    setToast({ text: t("finishFirst") });
  }

  async function publish(): Promise<boolean> {
    // Nothing is unfinished here, except in parts that are switched off.
    const done = await apply();

    if (done) {
      setLive(content);
    }

    return done;
  }

  const panels: Record<Tool, { title: string; hint: string; onBack?: () => void; body: () => ReactNode }> = {
    logo: {
      title: t("tools.logo"),
      hint: t("logo.hint"),
      body: () => <LogoTool content={content} storeName={store.name} onChange={edit} />,
    },
    colors: {
      title: t("tools.colors"),
      hint: t("colors.hint"),
      body: () => <ColorTool design={content.design} live={live.design.palette} category={store.category} onChange={(design, field) => edit({ design }, field)} />,
    },
    letters: {
      title: t("tools.letters"),
      hint: t("letters.hint"),
      body: () => <LetterTool design={content.design} storeName={store.name} onChange={(design) => edit({ design })} />,
    },
    first: {
      title: t("tools.first"),
      hint: t("first.hint"),
      body: () => <FirstScreenTool content={content} category={store.category} products={products} defaults={defaults} onChange={edit} />,
    },
    parts: {
      title: endPage ? t(`parts.names.${endPage}`) : view.parts.page === "part" && partType ? t(`parts.names.${partType}`) : t(view.parts.page === "add" ? "parts.add" : "tools.parts"),
      hint: endPage ? t(`ending.${endPage}Hint`) : view.parts.page === "part" ? "" : t(view.parts.page === "add" ? "parts.addHint" : "parts.hint"),
      onBack: view.parts.page === "list" ? undefined : () => setView({ tool: "parts", parts: list }),
      body: () => (
        <PartTool
          content={content}
          view={view.parts}
          category={store.category}
          products={products}
          starters={starters}
          onView={(parts) => setView({ tool: "parts", parts })}
          onOpenFirst={() => setView({ tool: "first", parts: list })}
          onChange={(next, field) => edit({ design: { ...content.design, sections: next } }, field)}
          onEnding={(ending, field) => edit({ ending }, field && `ending.${field}`)}
          notes={defaults.notes}
          about={content.tagline || defaults.tagline}
          onPlaced={(next, parts) => {
            preview.showAfterSave();
            edit({ design: { ...content.design, sections: next } });
            setView({ tool: "parts", parts });
          }}
          onTold={(text) => setToast({ text, action: t("undo"), onAction: stepBack })}
        />
      ),
    },
  };
  const panel = opened.tool && panels[opened.tool];

  return (
    <div className="fixed inset-0 grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-surface text-ink lg:grid-cols-[24rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_minmax(0,1fr)]">
      <div className="lg:col-span-2">
        <TopBar device={device} onDevice={setDevice} canUndo={canUndo} onUndo={stepBack} canPublish={changed && paths !== null} onPublish={openPublish} />
      </div>
      <main className="relative bg-black/40 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:border-s lg:border-line">
        <StoreFrame frame={preview.frame} path={paths?.previewPath ?? null} device={device} wide={wide} />
        {failure && !publishing ? (
          <div className="absolute inset-x-3 top-3 z-10 rounded-xl bg-surface">
            <ErrorMessage code={failure} />
          </div>
        ) : null}
        {opened.tool || toast || failure ? null : (
          <p className="pointer-events-none absolute inset-x-4 bottom-4 mx-auto w-fit rounded-full border border-accent/50 bg-surface px-4 py-2.5 text-center text-[15px] text-ink">{t("tapHint")}</p>
        )}
      </main>
      <div ref={bar} className="lg:col-start-1 lg:row-start-2">
        <ToolBar
          tool={opened.tool}
          onOpen={(tool) => {
            endToast();
            setView({ tool, parts: list });
          }}
        />
      </div>
      {panel ? (
        <SettingsPanel ref={sheet} title={panel.title} hint={panel.hint} onBack={panel.onBack} onDone={() => setView({ tool: null, parts: list })}>
          {panel.body()}
        </SettingsPanel>
      ) : null}
      {toast ? (
        <div className="absolute inset-x-3 top-[4.75rem] z-30 mx-auto max-w-md lg:top-auto lg:bottom-6 lg:start-[24rem]">
          <Toast toast={toast} onEnd={endToast} />
        </div>
      ) : null}
      {publishing && paths ? (
        <PublishSheet paths={paths} open={storeState(store) === "open"} storeUrl={storeUrl} failure={failure} onPublish={publish} onClose={() => setPublishing(false)} />
      ) : null}
    </div>
  );
}

// How much of the store the open settings hide on a phone.
function useCovered(sheet: RefObject<HTMLElement | null>, bar: RefObject<HTMLElement | null>, open: boolean): number {
  const { height } = useBox(sheet, open);
  const { height: barHeight } = useBox(bar);

  return open ? Math.max(0, height - barHeight) : 0;
}
