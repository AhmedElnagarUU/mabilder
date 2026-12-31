import { useEffect, useRef, useState } from "react";
import { sendRequest, type ApiResult, type ErrorCode } from "@/features/shop/request";
import type { OwnContent } from "../../types";

type Paths = { id: string; previewPath: string; nowPath: string };
type Saved = { draft: Paths };

const TYPING_PAUSE = 400;

// Saves the working draft shortly after each change, then calls onSaved.
// content is null while it cannot be shown, for example with unreadable colours.
export function useWorkingDraft(content: OwnContent | null, onSaved: () => void) {
  const [paths, setPaths] = useState<Paths | null>(null);
  const [failure, setFailure] = useState<ErrorCode | null>(null);
  // One save at a time, so that an older one never lands last.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const opened = useRef(false);
  const saved = useRef(onSaved);
  const body = content && JSON.stringify(content);

  useEffect(() => {
    saved.current = onSaved;
  });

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
    const timer = setTimeout(
      async () => {
        opened.current = true;
        const result = await save(body);

        if (outdated) {
          return;
        }

        setFailure(result.ok ? null : result.code);

        if (result.ok) {
          setPaths(result.data.draft);
          saved.current();
        }
      },
      opened.current ? TYPING_PAUSE : 0,
    );

    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [body]);

  // Puts exactly this content on the store, also when the last change was not saved yet.
  async function apply(): Promise<boolean> {
    if (!body) {
      return false;
    }

    const last = await save(body);
    const result = last.ok ? await sendRequest(`/api/designs/${encodeURIComponent(last.data.draft.id)}/apply`, "POST") : last;

    setFailure(result.ok ? null : result.code);
    return result.ok;
  }

  return { paths, failure, apply };
}
