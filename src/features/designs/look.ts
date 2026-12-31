// The look a store has or a draft would give it, and a key to tell two looks apart.
import { createHash } from "node:crypto";
import type { StoreLogo } from "../stores/logo";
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

// Both are zod output, so their keys are in one order.
export function sameLogo(first: StoreLogo | null, second: StoreLogo | null): boolean {
  return JSON.stringify(first) === JSON.stringify(second);
}
