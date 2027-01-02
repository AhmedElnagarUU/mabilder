import { toFieldNames } from "../shop/request";
import { createCategorySchema, type Category, type CategoryInput } from "./types";

// What the form holds: no photo is an empty text.
export type CategoryDraft = Omit<CategoryInput, "photoUrl"> & { photoUrl: string };

export function toCategoryDraft(category: Category | null): CategoryDraft {
  return {
    name: category?.name ?? "",
    photoUrl: category?.photoUrl ?? "",
    description: category?.description ?? "",
    hidden: category?.hidden ?? false,
    seoTitle: category?.seoTitle ?? "",
    seoDescription: category?.seoDescription ?? "",
  };
}

export function readCategoryDraft(draft: CategoryDraft): { ok: true; input: CategoryInput } | { ok: false; fields: string[] } {
  const result = createCategorySchema.safeParse({ ...draft, photoUrl: draft.photoUrl || null });

  return result.success
    ? { ok: true, input: result.data }
    : { ok: false, fields: toFieldNames(result.error.issues.map((issue) => ({ path: issue.path.join(".") }))) };
}
