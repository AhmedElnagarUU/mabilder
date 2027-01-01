import { useEffect, useRef, type RefObject } from "react";
import { isPreviewEvent, type PreviewUpdate, type PreviewView } from "../../preview-message";
import type { OwnContent } from "../../types";

const nothingOpen: PreviewView = { part: null, label: "", covered: 0, pencils: [] };

function noTap(): void {}

function send(frame: HTMLIFrameElement | null, update: Omit<PreviewUpdate, "type">): void {
  frame?.contentWindow?.postMessage({ type: "bochke-preview", ...update } satisfies PreviewUpdate, window.location.origin);
}

// Draws the content on the store inside the frame, in the browser alone, and says which part is being changed.
// content is null while it cannot be shown, for example with unreadable colours: the frame keeps what it has.
export function usePreview(
  frame: RefObject<HTMLIFrameElement | null>,
  content: OwnContent | null,
  current: PreviewView = nothingOpen,
  onTap: (part: string) => void = noTap,
): void {
  const tap = useRef(onTap);
  const sent = useRef<{ view: PreviewView; content: string | null }>({ view: current, content: null });

  useEffect(() => {
    tap.current = onTap;
  });

  // As text, because both are new objects each time.
  const view = JSON.stringify(current);
  const body = content && JSON.stringify(content);

  useEffect(() => {
    const next = JSON.parse(view) as PreviewView;
    const before = sent.current;
    sent.current = { view: next, content: body ?? before.content };
    send(frame.current, { view: next, scroll: before.view.part !== next.part, content: body && body !== before.content ? JSON.parse(body) : null });
  }, [frame, view, body]);

  useEffect(() => {
    function onMessage(event: MessageEvent): void {
      if (event.source !== frame.current?.contentWindow || event.origin !== window.location.origin || !isPreviewEvent(event.data)) {
        return;
      }

      if (event.data.type === "bochke-preview-tap") {
        tap.current(event.data.part);
      } else {
        const { view, content } = sent.current;
        send(frame.current, { view, scroll: true, content: content && JSON.parse(content) });
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [frame]);
}
