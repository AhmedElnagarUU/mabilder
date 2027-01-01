"use client";

import { useState } from "react";
import { useRouter } from "@/shared/i18n/navigation";
import type { LandingPage, MissingPart } from "../types";
import { hasChanges, readPageDraft, toDraftField, toPageDraft, type PageDraft } from "./page-draft";
import { sendPageRequest, type PageErrorCode, type PageResult } from "./page-request";

type Problem = { code: PageErrorCode; fields: string[]; missing: MissingPart[] };
export type Done = "saved" | "published" | "hidden" | "undone" | "linked" | "unlinked" | null;

// What happens to the words in the form when the server answers: the saved ones take their place, or they stay.
type After = "replace" | "keep" | "keep_newer";

// The saved page, the unsaved words, and every change that goes to the server.
export function usePageEditor(initial: LandingPage, onInvalid: (fields: string[]) => void) {
  const router = useRouter();
  const [page, setPage] = useState(initial);
  const [draft, setDraft] = useState(() => toPageDraft(initial));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [done, setDone] = useState<Done>(null);
  const pagePath = `/api/pages/${page.id}`;

  function change(update: (draft: PageDraft) => PageDraft): void {
    setDone(null);
    setDraft(update);
  }

  function fail(next: Problem): null {
    setDone(null);
    setProblem(next);

    if (next.fields.length > 0) {
      onInvalid(next.fields);
    }

    return null;
  }

  async function send(
    request: () => Promise<PageResult<{ page: LandingPage }>>,
    success: Done,
    after: After,
  ): Promise<LandingPage | null> {
    const sent = draft;
    setBusy(true);
    setProblem(null);
    setDone(null);
    const result = await request();
    setBusy(false);

    if (!result.ok) {
      const fields = result.code.startsWith("slug_") ? ["slug"] : result.paths.map((path) => toDraftField(path, sent.sections));
      return fail({ code: result.code, fields, missing: result.missing });
    }

    const saved = result.data.page;
    setPage(saved);
    setDraft((current) => (after === "keep" || (after === "keep_newer" && current !== sent) ? current : toPageDraft(saved)));
    setDone(success);
    router.refresh();
    return saved;
  }

  // Publishing saves what is typed too. Returns the saved page, or null when something has to be fixed first.
  async function save(publish = false): Promise<LandingPage | null> {
    const read = readPageDraft(page, draft);

    if (!read.ok) {
      return fail({ code: "invalid_request", fields: read.fields, missing: [] });
    }

    if (Object.keys(read.changes).length === 0 && !publish) {
      setProblem(null);
      setDone("saved");
      return page;
    }

    const body = {
      ...read.changes,
      ...(publish && { published: true }),
      // Items sold while the form was open are not put back.
      ...(read.changes.product && { stockBefore: page.product.stock }),
      version: page.version,
    };

    // Words typed while the request is on its way stay.
    return send(() => sendPageRequest(pagePath, "PATCH", body), publish ? "published" : "saved", "keep_newer");
  }

  // Unsaved words are saved first, because linking changes the page around them.
  async function link(productId: string | null): Promise<void> {
    const saved = await save();

    if (saved) {
      const body = productId ? { linked: true, productId } : { linked: false };
      await send(
        () => sendPageRequest(`${pagePath}/link`, "POST", { ...body, version: saved.version }),
        productId ? "linked" : "unlinked",
        "replace",
      );
    }
  }

  return {
    page,
    draft,
    busy,
    problem,
    done,
    dirty: hasChanges(page, draft),
    change,
    save,
    link,
    // Only hides the page: unsaved words stay in the form.
    hide: () => send(() => sendPageRequest(pagePath, "PATCH", { published: false, version: page.version }), "hidden", "keep"),
    undo: () => send(() => sendPageRequest(`${pagePath}/undo`, "POST"), "undone", "replace"),
    // The newest saved page in place of everything typed here: the seller is asked first.
    reload: () => send(() => sendPageRequest(pagePath, "GET"), null, "replace"),
  };
}

export type PageEditorState = ReturnType<typeof usePageEditor>;
