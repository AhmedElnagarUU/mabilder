import { useEffect, useRef, useState, type RefObject } from "react";
import { sendRequest, type ApiResult, type ErrorCode } from "@/features/shop/request";
import type { PreviewUpdate } from "../../preview-message";
import type { OwnContent } from "../../types";

type Saved = { draft: { id: string; previewPath: string } };

const TYPING_PAUSE = 400;

// Saves the working draft shortly after each change and has the preview redraw itself.
// content is null while it cannot be shown, for example with unreadable colours.
export function useWorkingDraft(content: OwnContent | null, frame: RefObject<HTMLIFrameElement | null>, part: RefObject<number | null>) {
  const [previewPath, setPreviewPath] = useState<string | null>(null);
  const [failure, setFailure] = useState<ErrorCode | null>(null);
  // One save at a time, so that an older one never lands last.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const body = content && JSON.stringify(content);

  function save(json: string): Promise<ApiResult<Saved>> {
    const next = queue.current.then(() => sendRequest<Saved>("/api/designs/custom", "PUT", JSON.parse(json)));
    queue.current = next;
    return next;
  }

  useEffect(() => {
    if (!body) {
      return;
    }

    let outdated = false;
    const timer = setTimeout(async () => {
      const result = await save(body);

      if (outdated) {
        return;
      }

      setFailure(result.ok ? null : result.code);

      if (result.ok) {
        const update: PreviewUpdate = { type: "bochke-preview", part: part.current };
        setPreviewPath(result.data.draft.previewPath);
        frame.current?.contentWindow?.postMessage(update, window.location.origin);
        part.current = null;
      }
    }, TYPING_PAUSE);

    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [body, frame, part]);

  // Puts exactly this content on the store, also when the last change was not saved yet.
  async function apply(): Promise<boolean> {
    if (!body) {
      return false;
    }

    const saved = await save(body);
    const result = saved.ok ? await sendRequest(`/api/designs/${encodeURIComponent(saved.data.draft.id)}/apply`, "POST") : saved;

    setFailure(result.ok ? null : result.code);
    return result.ok;
  }

  return { previewPath, failure, apply };
}
