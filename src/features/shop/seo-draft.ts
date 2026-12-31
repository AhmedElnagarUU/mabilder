import { emptySeo, seoSchema, type StoreSeo } from "../stores/marketing";
import { changedFields } from "./changed-fields";
import { readVerification } from "./pixel-id";

// What the form holds: every field is text while the owner types.
export type SeoDraft = { title: string; description: string; shareImageUrl: string; googleVerification: string };

type Read = { ok: true; changes: Partial<StoreSeo> } | { ok: false; fields: (keyof SeoDraft)[] };

export function toSeoDraft(seo: StoreSeo): SeoDraft {
  return {
    title: seo.title,
    description: seo.description,
    shareImageUrl: seo.shareImageUrl ?? "",
    googleVerification: seo.googleVerification ?? "",
  };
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
export function readSeoDraft(saved: StoreSeo, draft: SeoDraft): Read {
  const checked = seoSchema.safeParse(changedFields(saved, readSeo(draft)));

  return checked.success
    ? { ok: true, changes: checked.data }
    : { ok: false, fields: checked.error.issues.map((issue) => issue.path[0] as keyof SeoDraft) };
}
