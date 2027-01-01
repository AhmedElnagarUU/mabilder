import { useEffect, useRef, useState } from "react";
import { sendRequest, type ApiResult, type ErrorCode } from "@/features/shop/request";
import type { OwnContent } from "../../types";
import { createSaveQueue } from "./save-queue";

type Paths = { id: string; previewPath: string; nowPath: string };
type Saved = { draft: Paths };

const TYPING_PAUSE = 400;

function saveDraft(body: string): Promise<ApiResult<Saved>> {
  return sendRequest<Saved>("/api/designs/custom", "PUT", JSON.parse(body));
}

// Saves the working draft after each change, then calls onSaved. A tap is saved at once, typing after a short pause.
// content is null while it cannot be shown, for example with unreadable colours.
export function useWorkingDraft(content: OwnContent | null, typing: boolean, onSaved: () => void) {
  const [paths, setPaths] = useState<Paths | null>(null);
  const [failure, setFailure] = useState<ErrorCode | null>(null);
  const [queue] = useState(() => createSaveQueue(saveDraft));
  const saved = useRef(onSaved);
  const body = content && JSON.stringify(content);

  useEffect(() => {
    saved.current = onSaved;
  });

  useEffect(() => {
    if (!body) {
      return;
    }

    let outdated = false;
    const timer = setTimeout(
      async () => {
        const result = await queue.saveNewest(body);

        if (outdated || !result) {
          return;
        }

        setFailure(result.ok ? null : result.code);

        if (result.ok) {
          setPaths(result.data.draft);
          saved.current();
        }
      },
      typing ? TYPING_PAUSE : 0,
    );

    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [body, typing, queue]);

  // Puts exactly this content on the store, also when the last change was not saved yet.
  async function apply(): Promise<boolean> {
    if (!body) {
      return false;
    }

    const last = await queue.save(body);
    const result = last.ok ? await sendRequest(`/api/designs/${encodeURIComponent(last.data.draft.id)}/apply`, "POST") : last;

    setFailure(result.ok ? null : result.code);
    return result.ok;
  }

  return { paths, failure, apply };
}
