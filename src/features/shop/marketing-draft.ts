import { emptySeo, pixelNames, seoSchema, type PixelName, type StorePixels, type StoreSeo } from "../stores/marketing";
import { changedFields } from "./changed-fields";
import { readPixelId, readVerification } from "./pixel-id";

// What the forms hold: every field is text while the owner types.
export type SeoDraft = { title: string; description: string; shareImageUrl: string; googleVerification: string };
export type PixelsDraft = Record<PixelName, string>;

type Read<Changes, Field> = { ok: true; changes: Changes } | { ok: false; fields: Field[] };

export function toSeoDraft(seo: StoreSeo): SeoDraft {
  return {
    title: seo.title,
    description: seo.description,
    shareImageUrl: seo.shareImageUrl ?? "",
    googleVerification: seo.googleVerification ?? "",
  };
}

export function toPixelsDraft(pixels: StorePixels): PixelsDraft {
  return Object.fromEntries(pixelNames.map((name) => [name, pixels[name] ?? ""])) as PixelsDraft;
}

function readSeo(draft: SeoDraft): StoreSeo {
  return {
    ...emptySeo,
    title: draft.title.trim(),
    description: draft.description.trim(),
    shareImageUrl: draft.shareImageUrl.trim() || null,
    googleVerification: readVerification(draft.googleVerification),
  };
}

// Only what the owner changed, checked with the same rules as the server.
export function readSeoDraft(saved: StoreSeo, draft: SeoDraft): Read<Partial<StoreSeo>, keyof SeoDraft> {
  const checked = seoSchema.safeParse(changedFields(saved, readSeo(draft)));

  return checked.success
    ? { ok: true, changes: checked.data }
    : { ok: false, fields: checked.error.issues.map((issue) => issue.path[0] as keyof SeoDraft) };
}

export function readPixelsDraft(saved: StorePixels, draft: PixelsDraft): Read<Partial<StorePixels>, PixelName> {
  const fields: PixelName[] = [];
  const changes: Partial<StorePixels> = {};

  for (const name of pixelNames) {
    const id = readPixelId(name, draft[name]);

    if (id === undefined) {
      fields.push(name);
    } else if (id !== saved[name]) {
      changes[name] = id;
    }
  }

  return fields.length > 0 ? { ok: false, fields } : { ok: true, changes };
}
