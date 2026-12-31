import type { PublicStore } from "../stores/types";
import type { DraftContent } from "./types";

// The store as it would look with the draft applied. Nothing else of the draft reaches the page.
export function overlayDraft(store: PublicStore, draft: DraftContent): PublicStore {
  const { design, headline, tagline, coverUrl } = draft;

  return { ...store, design, headline, tagline, coverUrl };
}
