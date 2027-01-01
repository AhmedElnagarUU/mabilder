// The look a store has or a draft would give it, and a key to tell two looks apart.
import { createHash } from "node:crypto";
import { readyEnding } from "../stores/ending";
import type { Store } from "../stores/types";
import type { DraftContent } from "./types";

export function lookOfStore(store: Store): DraftContent {
  const { design, headline, tagline, coverUrl, style, accent } = store;

  return design
    ? { design, headline, tagline, coverUrl, style: null, accent: null }
    : { design: null, headline, tagline, coverUrl, style, accent };
}

// A designed look does not depend on the ready style under it. Designs are zod output, so keys are in one order.
export function lookKey({ design, headline, tagline, coverUrl, style, accent }: DraftContent): string {
  const ready = design ? [null, null] : [style, accent];

  return createHash("sha256")
    .update(JSON.stringify([design, headline, tagline, coverUrl, ...ready]))
    .digest("base64url");
}

type StoreParts = Pick<Store, "logo" | "ending">;

// What the Customize page changes that is the store's own and not a look. Both are zod output, so their keys are in one order.
export function sameStoreParts(first: StoreParts, second: StoreParts): boolean {
  return JSON.stringify([first.logo, first.ending]) === JSON.stringify([second.logo, second.ending]);
}

// Everything of the store that the Customize page can change, as a key.
export function storeKey(store: Store): string {
  const ending = JSON.stringify(store.ending);
  // Left out while it is the ready one, so that changes begun before it existed are kept.
  const own = JSON.stringify(store.logo) + (ending === JSON.stringify(readyEnding) ? "" : ending);

  return createHash("sha256").update(lookKey(lookOfStore(store)) + own).digest("base64url");
}
