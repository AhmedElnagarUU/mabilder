"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { useIsClient } from "@/features/shop/components/use-is-client";
import type { StoreDesign } from "@/features/stores/design";
import type { StoreEnding } from "@/features/stores/ending";
import { nichePhoto } from "@/features/stores/niches";
import { storeState } from "@/features/stores/state";
import { checkOwnColors } from "../../check-colors";
import type { CustomizeStart } from "../../customize";
import { livePreviewPath } from "@/features/store-pages/live-preview";
import { sectionProblem } from "../../own-sections";
import type { OwnContent } from "../../types";
import { canKeepWork, readWork, shownContent, startWork, writeWork } from "./browser-work";
import { ColorTool } from "./color-tool";
import { FirstScreenTool } from "./first-screen-tool";
import { FooterEditor } from "./footer-editor";
import { LetterTool } from "./letter-tool";
import { LogoTool } from "./logo-tool";
import { HeaderTool } from "./header-tool";
import { MenuWhatsapp, TopLineTool } from "./line-tools";
import { InfoEditor } from "./info-editor";
import { OtherLook } from "./other-look";
import { PageTabs, StartBar } from "./page-tabs";
import { PartList } from "./part-list";
import { PartTool } from "./part-tool";
import { PublishSheet } from "./publish-sheet";
import { listOf, pageList, partOf, screenOf, type Screen } from "./screen";
import { SettingsPanel } from "./settings-panel";
import { StoreFrame, type Device } from "./store-frame";
import { StyleList } from "./style-list";
import { Toast, type ToastText } from "./toast";
import { TopBar } from "./top-bar";
import { useBox } from "./use-box";
import { useEditor } from "./use-editor";
import { usePreview } from "./use-preview";
import { usePublish } from "./use-publish";
import { useWide } from "./use-wide";

type Props = CustomizeStart & { storeUrl: string };

// The work is in the browser, so only the browser can draw the page.
export function CustomizeEditor(props: Props) {
  const t = useTranslations("shop.customize");

  return useIsClient() ? <Editor {...props} /> : <p className="fixed inset-0 grid place-items-center bg-surface text-[15px] text-muted">{t("loading")}</p>;
}

function Editor({ store, storeUrl, products, current, startedFrom, ended, unfinished, starters, defaults }: Props) {
  const t = useTranslations("shop.customize");
  const wide = useWide();
  const [start] = useState(() => startWork(readWork(store.id, starters), { current, startedFrom, unfinished }));
  const { content, change, undo, canUndo } = useEditor(start.state === "other_look" ? current : start.content);
  // Work from before the store got another look: the seller chooses what to go on with.
  const [asking, setAsking] = useState(start.state === "other_look");
  const [look, setLook] = useState(startedFrom);
  const [kept] = useState(canKeepWork);
  // What the store shows now: the published content, after a publish here too.
  const [live, setLive] = useState(current);
  // null: nothing is open. Next to the store there is always room for the list.
  const [opened, setScreen] = useState<Screen | null>(null);
  const [device, setDevice] = useState<Device>("phone");
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState<ToastText | null>(() =>
    start.state === "resumed" ? { text: t("resumed"), action: t("startAgain"), onAction: () => change(current) } : null,
  );
  const endToast = useCallback(() => setToast(null), []);

  const { sections } = content.design;
  const sheet = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const screen = opened ?? (wide ? pageList : null);
  const covered = useCovered(sheet, bar, screen !== null && !wide);

  const badColors = checkOwnColors(content.design.palette).length > 0;
  const shown = badColors ? null : shownContent(content, starters);
  const nameOf = (place: Screen): string => (place.name === "part" ? t(`parts.names.${sections[place.index].type}`) : t(`screens.${place.name}`));
  const title = screen ? nameOf(screen) : "";
  const part = partOf(screen);

  const pencils = [
    { part: "menu", label: t("screens.menuShort") },
    ...[{ name: "logo" }, { name: "first" }, ...sections.map((_, index) => ({ name: "part", index })), { name: "info" }, { name: "footer" }].map(
      (place) => ({ part: partOf(place as Screen)!, label: nameOf(place as Screen) }),
    ),
  ];
  const frame = useRef<HTMLIFrameElement>(null);
  usePreview(frame, shown, { part, label: part === null ? "" : title, covered, pencils }, (tapped) => open(screenOf(tapped)));
  const { failure, publish: send } = usePublish(ended);

  const changed = JSON.stringify(content) !== JSON.stringify(live);

  useEffect(() => {
    if (!asking) {
      writeWork(store.id, { startedFrom: look, content: changed ? content : null });
    }
  }, [asking, store.id, look, changed, content]);

  function open(next: Screen | null): void {
    endToast();
    setScreen(next);
  }

  function edit(changes: Partial<OwnContent>, field?: string): void {
    endToast();
    change(changes, field);
  }

  function stepBack(): void {
    endToast();
    undo();
    // The part that was open may be somewhere else now.
    if (opened?.name === "part") {
      setScreen(pageList);
    }
  }

  function openPublish(): void {
    const index = sections.findIndex((section) => sectionProblem(section, starters));

    if (badColors) {
      setScreen({ name: "colors" });
    } else if (index >= 0) {
      setScreen({ name: "part", index });
    } else {
      setPublishing(true);
      return;
    }

    setToast({ text: t("finishFirst") });
  }

  async function publish(): Promise<boolean> {
    // Nothing is unfinished here, except in parts that are switched off.
    const newLook = shown && (await send(shown));

    if (newLook) {
      setLive(content);
      setLook(newLook);
    }

    return Boolean(newLook);
  }

  const samplePhoto = nichePhoto(store.category);
  const photo = content.coverUrl ?? samplePhoto;
  const editDesign = (design: StoreDesign, field?: string) => edit({ design }, field);
  const editEnding = (ending: StoreEnding, field?: string) => edit({ ending }, field && `ending.${field}`);

  function settingsOf(place: Screen): ReactNode {
    switch (place.name) {
      case "page":
        return (
          <PartList
            content={content}
            storeName={store.name}
            defaults={defaults}
            products={products}
            samplePhoto={samplePhoto}
            problems={sections.flatMap((section, index) => (sectionProblem(section, starters) ? [index] : []))}
            onOpen={open}
          />
        );
      case "style":
        return <StyleList store={store} design={content.design} photo={photo} onOpen={open} />;
      case "top":
        return <TopLineTool ending={content.ending} ready={defaults.top} onChange={editEnding} />;
      case "logo":
        return <LogoTool content={content} storeName={store.name} onChange={edit} />;
      case "menu":
        return (
          <div className="space-y-5">
            <MenuWhatsapp ending={content.ending} ready={defaults.menu} onChange={editEnding} />
            <HeaderTool design={content.design} photo={photo} onChange={editDesign} />
          </div>
        );
      case "first":
        return <FirstScreenTool content={content} category={store.category} products={products} defaults={defaults} onChange={edit} />;
      case "colors":
        return <ColorTool design={content.design} live={live.design.palette} category={store.category} onChange={editDesign} />;
      case "letters":
        return <LetterTool design={content.design} storeName={store.name} onChange={editDesign} />;
      case "info":
        return <InfoEditor ending={content.ending} ready={defaults.notes} onChange={editEnding} />;
      case "footer":
        return <FooterEditor ending={content.ending} about={content.tagline || defaults.tagline} whatsapp={defaults.whatsapp} palette={content.design.palette} onChange={editEnding} />;
      case "add":
      case "part":
        return (
          <PartTool
            design={content.design}
            index={place.name === "part" ? place.index : null}
            category={store.category}
            products={products}
            starters={starters}
            onOpen={open}
            onChange={editDesign}
            onPlaced={(design, index) => {
              edit({ design });
              setScreen({ name: "part", index });
            }}
            onTold={(text) => setToast({ text, action: t("undo"), onAction: stepBack })}
          />
        );
    }
  }

  return (
    <div className="fixed inset-0 grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-surface text-ink lg:grid-cols-[24rem_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
      <div className="lg:col-span-2">
        <TopBar note={changed ? t(kept ? "keptHere" : "notKept") : ""} device={device} onDevice={setDevice} canUndo={canUndo} onUndo={stepBack} canPublish={changed && !ended} onPublish={openPublish} />
      </div>
      <main className="relative bg-black/40 lg:col-start-2 lg:row-start-2 lg:border-s lg:border-line">
        <StoreFrame frame={frame} path={livePreviewPath} device={device} wide={wide} />
        {failure && !publishing ? (
          <div className="absolute inset-x-3 top-3 z-10 rounded-xl bg-surface">
            <ErrorMessage code={failure} />
          </div>
        ) : null}
      </main>
      {wide ? null : (
        <div ref={bar}>
          <StartBar onOpen={(tab) => open({ name: tab })} />
        </div>
      )}
      {screen ? (
        <SettingsPanel
          ref={sheet}
          title={title}
          hint={screen.name === "part" ? undefined : t(`hints.${screen.name}`)}
          tabs={screen.name === "page" || screen.name === "style" ? <PageTabs tab={screen.name} onOpen={(tab) => open({ name: tab })} /> : undefined}
          back={{ label: t(listOf(screen) === "page" ? "back" : "tabs.style"), onClick: () => open({ name: listOf(screen) }) }}
          tall={screen.name === "page" || screen.name === "add"}
          onDone={() => open(null)}
        >
          {settingsOf(screen)}
        </SettingsPanel>
      ) : null}
      {toast ? (
        <div className="absolute inset-x-3 top-[4.75rem] z-30 mx-auto max-w-md lg:top-auto lg:bottom-6 lg:start-[24rem]">
          <Toast toast={toast} onEnd={endToast} />
        </div>
      ) : null}
      {publishing ? (
        <PublishSheet content={shown} open={storeState(store) === "open"} storeUrl={storeUrl} failure={failure} onPublish={publish} onClose={() => setPublishing(false)} />
      ) : null}
      {asking ? (
        <OtherLook
          onContinue={() => {
            setAsking(false);
            change(start.content);
          }}
          onStartNew={() => setAsking(false)}
        />
      ) : null}
    </div>
  );
}

// How much of the store the open settings hide on a phone.
function useCovered(sheet: RefObject<HTMLElement | null>, bar: RefObject<HTMLElement | null>, open: boolean): number {
  const { height } = useBox(sheet, open);
  const { height: barHeight } = useBox(bar, open);

  return open ? Math.max(0, height - barHeight) : 0;
}
