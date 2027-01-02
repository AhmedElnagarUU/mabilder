// The signed-in seller's own store, drawn in the browser while it is being changed. The Customize page and the page editor show it in
// a frame. Tokens of designs are random and never this word.
import type { StorePage } from "./types";

export const livePreviewToken = "customize";
export const livePreviewPath = `/preview/${livePreviewToken}`;

export type PageContact = { address: string; hours: string; instagram: string };
// Draws this page in the frame, in place of the home page.
export type PagePreviewMessage = { type: "bochke-page-preview"; page: StorePage; contact: PageContact | null };

export function isPagePreviewMessage(value: unknown): value is PagePreviewMessage {
  return typeof value === "object" && value !== null && (value as { type?: unknown }).type === "bochke-page-preview";
}
