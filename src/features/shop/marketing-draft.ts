import { emptySeo, pixelNames, seoSchema, type PixelName, type StorePixels, type StoreSeo } from "../stores/marketing";
import type { UpdateStoreInput } from "../stores/types";
import { changedFields } from "./changed-fields";
import { readPixelId, readVerification } from "./pixel-id";

// What the form holds: every field is text while the owner types.
export type MarketingDraft = {
  title: string;
  description: string;
  shareImageUrl: string;
  googleVerification: string;
} & Record<PixelName, string>;

export type MarketingField = keyof MarketingDraft;

export function toMarketingDraft(seo: StoreSeo, pixels: StorePixels): MarketingDraft {
  return {
    title: seo.title,
    description: seo.description,
    shareImageUrl: seo.shareImageUrl ?? "",
    googleVerification: seo.googleVerification ?? "",
    ...(Object.fromEntries(pixelNames.map((name) => [name, pixels[name] ?? ""])) as Record<PixelName, string>),
  };
}

function readSeo(draft: MarketingDraft): StoreSeo {
  return {
    ...emptySeo,
    title: draft.title.trim(),
    description: draft.description.trim(),
    shareImageUrl: draft.shareImageUrl.trim() || null,
    googleVerification: readVerification(draft.googleVerification),
  };
}

// Only what the owner changed, checked with the same rules as the server.
export function readMarketingDraft(
  saved: { seo: StoreSeo; pixels: StorePixels },
  draft: MarketingDraft,
): { ok: true; changes: UpdateStoreInput } | { ok: false; fields: MarketingField[] } {
  const seo = changedFields(saved.seo, readSeo(draft));
  const checked = seoSchema.safeParse(seo);
  const fields: MarketingField[] = checked.success
    ? []
    : checked.error.issues.map((issue) => issue.path[0] as MarketingField);
  const pixels: Partial<StorePixels> = {};

  for (const name of pixelNames) {
    const id = readPixelId(name, draft[name]);

    if (id === undefined) {
      fields.push(name);
    } else if (id !== saved.pixels[name]) {
      pixels[name] = id;
    }
  }

  if (fields.length > 0 || !checked.success) {
    return { ok: false, fields };
  }

  return {
    ok: true,
    changes: {
      ...(Object.keys(checked.data).length > 0 && { seo: checked.data }),
      ...(Object.keys(pixels).length > 0 && { pixels }),
    },
  };
}
