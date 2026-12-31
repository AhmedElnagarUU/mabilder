"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { isPreviewUpdate, type PreviewEvent, type PreviewView } from "../preview-message";

type Mark = { top: number; height: number; label: string };

// Room for the name of the part above it, and for what stands under its heading.
const NAME = 32;
const UNDER_HEADING = 90;

function findPart(part: string): Element | null {
  return part === "logo" ? document.querySelector(".hd-row") : (document.querySelector(`[data-part="${CSS.escape(part)}"]`)?.firstElementChild ?? null);
}

// The part from its top, or from lower down when its words would be behind the open settings.
function scrollTarget(part: string, element: Element, covered: number): number {
  const { top } = element.getBoundingClientRect();
  const heading = part === "logo" ? null : element.querySelector("h1, h2")?.getBoundingClientRect();
  const hidden = heading ? heading.bottom + UNDER_HEADING - top + NAME - (window.innerHeight - covered) : 0;

  return part === "logo" ? 0 : window.scrollY + top - NAME + Math.max(0, hidden);
}

function partAt(target: EventTarget | null): string | null {
  const element = target instanceof Element ? target : null;
  return element?.closest(".hd") ? "logo" : (element?.closest("[data-part]")?.getAttribute("data-part") ?? null);
}

function tell(event: PreviewEvent): void {
  window.parent.postMessage(event, window.location.origin);
}

// Inside the Customize page: a tap names the part instead of following a link, a saved change is drawn in place,
// and the part being changed is outlined. Opened on its own, the preview works like the store.
export function PreviewSync() {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [mark, setMark] = useState<Mark | null>(null);
  const view = useRef<PreviewView>({ part: null, label: "", covered: 0 });
  const mustScroll = useRef(false);

  const draw = useCallback(() => {
    const { part, label, covered } = view.current;
    const element = part === null ? null : findPart(part);
    const box = element?.getBoundingClientRect();

    document.body.style.paddingBottom = `${covered}px`;
    setMark(box ? { top: box.top + window.scrollY, height: box.height, label } : null);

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

  return mark ? (
    <div aria-hidden className="s-mark" data-inside={mark.top < NAME || undefined} style={{ top: mark.top, height: mark.height }}>
      <span>{mark.label}</span>
    </div>
  ) : null;
}
