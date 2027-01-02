import { toFieldNames } from "../shop/request";
import type { PageContact } from "./live-preview";
import { changePageSchema, type PageContent, type StorePage } from "./types";

// What the form holds: no photo is an empty text, and contact is there only on the page Contact us.
export type PageDraft = Omit<PageContent, "photoUrl"> & { photoUrl: string; contact: PageContact | null };

export function toPageDraft(page: PageContent, contact: PageContact | null): PageDraft {
  const { title, photoUrl, text, returns, button, questions, table, shown, inMenu, inFooter, seoTitle, seoDescription } = page;
  return { title, photoUrl: photoUrl ?? "", text, returns, button, questions, table, shown, inMenu, inFooter, seoTitle, seoDescription, contact };
}

// What the page would show now.
export function draftPage(draft: PageDraft, slug: string): StorePage {
  const { title, text, returns, button, questions, table, shown, inMenu, inFooter, seoTitle, seoDescription } = draft;
  return { slug, title, photoUrl: draft.photoUrl || null, text, returns, button, questions, table, shown, inMenu, inFooter, seoTitle, seoDescription };
}

// Empty questions are left out instead of refused.
export function readPageDraft(draft: PageDraft): { ok: true; input: object } | { ok: false; fields: string[] } {
  const { contact, photoUrl, questions, ...content } = draft;
  const result = changePageSchema.safeParse({
    ...content,
    photoUrl: photoUrl || null,
    questions: questions.filter(({ question, answer }) => question.trim() || answer.trim()),
    ...(contact && { contact }),
  });

  return result.success
    ? { ok: true, input: result.data }
    : { ok: false, fields: toFieldNames(result.error.issues.map((issue) => ({ path: issue.path.join(".") }))) };
}
