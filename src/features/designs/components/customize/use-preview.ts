import { useCallback, useEffect, useRef } from "react";
import { isPreviewEvent, type PreviewUpdate, type PreviewView } from "../../preview-message";

// Talks to the store inside the frame: which part is being changed, and which part was tapped.
export function usePreview({ part, label, covered }: PreviewView, onTap: (part: string) => void) {
  const frame = useRef<HTMLIFrameElement>(null);
  const view = useRef<PreviewView>({ part, label, covered });
  const tap = useRef(onTap);
  const scrollAfterSave = useRef(false);

  const send = useCallback((changes: Pick<PreviewUpdate, "refresh" | "scroll">) => {
    const update: PreviewUpdate = { type: "bochke-preview", view: view.current, ...changes };
    frame.current?.contentWindow?.postMessage(update, window.location.origin);
  }, []);

  useEffect(() => {
    tap.current = onTap;
  });

  useEffect(() => {
    const moved = view.current.part !== part;
    view.current = { part, label, covered };
    send({ refresh: false, scroll: moved && !scrollAfterSave.current });
  }, [part, label, covered, send]);

  useEffect(() => {
    function onMessage(event: MessageEvent): void {
      if (event.source !== frame.current?.contentWindow || event.origin !== window.location.origin || !isPreviewEvent(event.data)) {
        return;
      }

      if (event.data.type === "bochke-preview-tap") {
        tap.current(event.data.part);
      } else {
        send({ refresh: false, scroll: true });
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [send]);

  const refresh = useCallback(() => {
    send({ refresh: true, scroll: scrollAfterSave.current });
    scrollAfterSave.current = false;
  }, [send]);

  // A part that was just added or moved is in its new place only after the next save.
  const showAfterSave = useCallback(() => {
    scrollAfterSave.current = true;
  }, []);

  return { frame, refresh, showAfterSave };
}
