import type { PublicStore } from "../stores/types";
import type { DraftContent } from "./types";

// The store as it would look with the draft applied. Nothing else of the draft reaches the page.
export function overlayDraft(store: PublicStore, draft: DraftContent): PublicStore {
  const { design, headline, tagline, coverUrl, style, accent } = draft;
  const ready = !design && style ? { style, accent } : {};

  return { ...store, ...ready, design, headline, tagline, coverUrl };
}
