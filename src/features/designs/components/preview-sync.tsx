"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { isPreviewUpdate, type PreviewEvent, type PreviewPencil, type PreviewView } from "../preview-message";

type Mark = { top: number; height: number; label: string };
type Pencil = PreviewPencil & { top: number; place: "head" | "middle" | "end" };

// Room for the name of the part above it, and for what stands under its heading.
const NAME = 32;
const UNDER_HEADING = 90;
// Under the two buttons of the header.
const HEAD_PENCILS = 64;

// Parts of the top of the store: always in sight, so there is nothing to scroll to.
const headParts = ["top", "logo", "menu"];

function findPart(part: string): Element | null {
  if (part === "menu") {
    return document.querySelector(".hd-links");
  }

  if (part === "top") {
    return document.querySelector(".hd-news");
  }

  return part === "logo" ? document.querySelector(".hd-row") : (document.querySelector(`[data-part="${CSS.escape(part)}"]`)?.firstElementChild ?? null);
}

// The part from its top, or from lower down when its words would be behind the open settings.
function scrollTarget(part: string, element: Element, covered: number): number {
  const { top } = element.getBoundingClientRect();
  const heading = element.querySelector("h1, h2")?.getBoundingClientRect();
  const hidden = heading ? heading.bottom + UNDER_HEADING - top + NAME - (window.innerHeight - covered) : 0;

  return headParts.includes(part) ? 0 : window.scrollY + top - NAME + Math.max(0, hidden);
}

function partAt(target: EventTarget | null): string | null {
  const element = target instanceof Element ? target : null;
  const pencil = element?.closest("[data-pencil]")?.getAttribute("data-pencil");

  if (pencil) {
    return pencil;
  }

  if (element?.closest(".hd-news")) {
    return "top";
  }

  if (element?.closest(".hd-start")) {
    return "menu";
  }

  return element?.closest(".hd") ? "logo" : (element?.closest("[data-part]")?.getAttribute("data-part") ?? null);
}

// The menu of the store opens while its settings are open. Wide pages have its links in the header instead.
function showMenu(shown: boolean): void {
  const menu = document.querySelector<HTMLDialogElement>("dialog.s-menu");
  const hasButton = (menu?.previousElementSibling?.getClientRects().length ?? 0) > 0;

  if (!menu) {
    return;
  }

  if (!shown || !hasButton) {
    menu.close();
    return;
  }

  if (!menu.open) {
    menu.showModal();
    (document.activeElement as HTMLElement | null)?.blur();
  }

  // What can be changed in it is at its end.
  menu.scrollTop = menu.scrollHeight;
}

// Where the buttons stand: two under the header, one on the photo, the others beside the title of their part.
function placePencils(pencils: PreviewPencil[]): Pencil[] {
  const header = document.querySelector(".hd-row")?.getBoundingClientRect().bottom ?? 0;

  return pencils.flatMap((pencil): Pencil[] => {
    const box = pencil.part === "menu" ? null : findPart(pencil.part)?.getBoundingClientRect();
    const scrolled = window.scrollY;

    if (headParts.includes(pencil.part)) {
      return [{ ...pencil, top: header + scrolled + 8, place: "head" }];
    }

    if (!box || box.height === 0) {
      return [];
    }

    return pencil.part === "hero"
      ? [{ ...pencil, top: box.top + scrolled + Math.max(HEAD_PENCILS, Math.min(box.height, window.innerHeight) * 0.4), place: "middle" }]
      : [{ ...pencil, top: box.top + scrolled + 12, place: "end" }];
  });
}

function tell(event: PreviewEvent): void {
  window.parent.postMessage(event, window.location.origin);
}

// Inside the Customize page: a tap names the part instead of following a link, a saved change is drawn in place,
// and the part being changed is outlined. While nothing is being changed, every part has a button. Opened on its own, the preview works like the store.
export function PreviewSync() {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [mark, setMark] = useState<Mark | null>(null);
  const [pencils, setPencils] = useState<Pencil[]>([]);
  const view = useRef<PreviewView>({ part: null, label: "", covered: 0, pencils: [] });
  const mustScroll = useRef(false);

  const draw = useCallback(() => {
    const { part, label, covered } = view.current;
    const element = part === null ? null : findPart(part);
    const box = element?.getBoundingClientRect();

    document.documentElement.style.setProperty("--covered", `${covered}px`);
    showMenu(part === "menu");
    setPencils(part === null ? placePencils(view.current.pencils) : []);
    setMark(box && box.height > 0 ? { top: box.top + window.scrollY, height: box.height, label } : null);

    if (part !== null && element && mustScroll.current) {
      window.scrollTo({ top: scrollTarget(part, element, covered), behavior: "instant" });
      mustScroll.current = false;
    }
  }, []);

  useEffect(() => {
    if (window.parent === window) {
      return;
    }

    function onMessage(event: MessageEvent): void {
      if (event.origin !== window.location.origin || !isPreviewUpdate(event.data)) {
        return;
      }

      view.current = event.data.view;
      mustScroll.current ||= event.data.scroll;

      if (event.data.refresh) {
        startRefresh(() => router.refresh());
      } else {
        draw();
      }
    }

    function onClick(event: MouseEvent): void {
      event.preventDefault();
      event.stopPropagation();
      const part = partAt(event.target);

      if (part !== null) {
        tell({ type: "bochke-preview-tap", part });
      }
    }

    const resized = new ResizeObserver(draw);

    document.documentElement.dataset.editing = "";
    window.addEventListener("message", onMessage);
    window.addEventListener("click", onClick, true);
    resized.observe(document.body);
    tell({ type: "bochke-preview-ready" });

    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("click", onClick, true);
      resized.disconnect();
    };
  }, [router, draw]);

  useEffect(() => {
    if (!refreshing) {
      // After the new page is laid out.
      const frame = requestAnimationFrame(draw);
      return () => cancelAnimationFrame(frame);
    }
  }, [refreshing, draw]);

  const button = ({ part, label, top, place }: Pencil) => (
    <button key={part} type="button" data-pencil={part} className={`s-pencil s-pencil-${place}`} style={place === "head" ? undefined : { top }}>
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" width="16" height="16">
        <path d="m15 5 4 4L8 20H4v-4L15 5ZM13 7l4 4" />
      </svg>
      {label}
    </button>
  );
  const head = pencils.filter(({ place }) => place === "head");

  return (
    <>
      {mark ? (
        <div aria-hidden className="s-mark" data-inside={mark.top < NAME || undefined} style={{ top: mark.top, height: mark.height }}>
          <span>{mark.label}</span>
        </div>
      ) : null}
      {head.length > 0 ? (
        <div className="s-pencils" style={{ top: head[0].top }}>
          {head.map(button)}
        </div>
      ) : null}
      {pencils.filter(({ place }) => place !== "head").map(button)}
    </>
  );
}
