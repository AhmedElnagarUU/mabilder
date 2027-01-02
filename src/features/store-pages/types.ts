import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";
import type { ReadyPage } from "./names";

export const MAX_OWN_PAGES = 20;
export const MAX_QUESTIONS = 30;
export const MAX_ROWS = 40;
export const MAX_COLUMNS = 6;

const words = (max: number) => z.string().trim().max(max);
const required = (max: number) => words(max).min(1);

const fields = {
  title: required(60),
  photoUrl: words(2000).refine(isSafeImageUrl, "Use an http(s) image URL.").nullable(),
  text: words(4000),
  // Only the page delivery shows it, under its prices.
  returns: words(2000),
  // An empty label or an empty place: no button. A category that is gone opens all products.
  button: z.object({ label: words(40), opens: z.string().max(200).regex(/^(|products|whatsapp|c\/[^/?#\s]+)$/) }).strict(),
  questions: z.array(z.object({ question: required(160), answer: required(1000) }).strict()).max(MAX_QUESTIONS),
  // The first row names the columns. Empty: no table.
  table: z
    .array(z.array(words(60)).min(1).max(MAX_COLUMNS))
    .max(MAX_ROWS)
    .refine((rows) => rows.every((row) => row.length === rows[0].length), "Every row needs the same number of columns."),
  shown: z.boolean(),
  inMenu: z.boolean(),
  inFooter: z.boolean(),
  // Empty means: search engines get the title and the text.
  seoTitle: words(70),
  seoDescription: words(170),
};

// Where customers find the store. Kept with the store, because the foot of every page shows it too.
const contact = z.object({ address: words(160), hours: words(120), instagram: words(200) }).partial().strict();

export const pageContentSchema = z.object(fields).strict();
export const changePageSchema = z.object({ ...fields, contact }).partial().strict();
// Only a title is needed. The rest is empty, and the page is hidden.
export const createPageSchema = z.object(fields).partial().required({ title: true }).strict();

export type PageContent = z.infer<typeof pageContentSchema>;
export type PageChanges = Partial<PageContent>;

// The slug is its address, /<slug>, and never changes.
export type StorePage = PageContent & { slug: string };
export type ListedPage = StorePage & { ready: ReadyPage | null };

export const emptyPage: PageContent = {
  title: "", photoUrl: null, text: "", returns: "", button: { label: "", opens: "" }, questions: [], table: [],
  shown: false, inMenu: true, inFooter: true, seoTitle: "", seoDescription: "",
};
