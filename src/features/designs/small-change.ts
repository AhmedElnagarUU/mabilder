// A small change to the look the store has now: a colour, the letters, one part.
import { z } from "zod";
import { storeDesignSchema, type StoreDesign } from "../stores/design";
import { updateStoreSchema } from "../stores/types";
import { TOO_CLOSE } from "./check-others";
import type { Issue } from "./types";

// More than this is a new look, which needs the guide.
export const MAX_CHANGED_PARTS = 3;

const { palette, photoFit } = storeDesignSchema.shape;

// photoFit has a default, which would change a store that did not ask for it. The name stays the seller's.
export const designChangeSchema = z
  .object({ ...storeDesignSchema.shape, palette: palette.partial(), photoFit: photoFit.unwrap() })
  .omit({ name: true })
  .partial()
  .strict();

export const changeDesignSchema = z
  .object({
    // One sentence the seller sees next to the draft.
    note: z.string().trim().min(3).max(300),
    design: designChangeSchema.default({}),
    headline: updateStoreSchema.shape.headline,
    tagline: updateStoreSchema.shape.tagline,
    coverUrl: updateStoreSchema.shape.coverUrl,
  })
  .strict();

export type DesignChange = z.infer<typeof designChangeSchema>;

export function applyChange(design: StoreDesign, change: DesignChange): StoreDesign {
  return storeDesignSchema.parse({ ...design, ...change, palette: { ...design.palette, ...change.palette } });
}

function sameIssue(first: Issue, second: Issue): boolean {
  return first.code === second.code && first.path === second.path;
}

// Only what the change makes worse is refused: the seller did not ask to repair the rest.
// Being close to another store is no reason either, because the look was already the seller's.
export function splitNewIssues(after: Issue[], before: Issue[]): { refused: Issue[]; warnings: Issue[] } {
  const added = after.filter((issue) => !before.some((old) => sameIssue(old, issue)));

  return {
    refused: added.filter((issue) => issue.code !== TOO_CLOSE),
    warnings: added.filter((issue) => issue.code === TOO_CLOSE),
  };
}
