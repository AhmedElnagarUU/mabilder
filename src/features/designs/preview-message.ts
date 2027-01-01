// What the Customize page and the store inside it tell each other.
import type { OwnContent } from "./types";

// The signed-in seller's own store, drawn in the browser. Tokens of designs are random and never this word.
export const livePreviewToken = "customize";
export const livePreviewPath = `/preview/${livePreviewToken}`;

// A button the preview draws on a part of the store.
export type PreviewPencil = { part: string; label: string };
// part: "top", "logo", "menu", "hero", "info", "footer" or the place of a section. covered: how much of the bottom the open settings hide.
export type PreviewView = { part: string | null; label: string; covered: number; pencils: PreviewPencil[] };
// content: what to draw now, or null when only the view changed.
export type PreviewUpdate = { type: "bochke-preview"; view: PreviewView; scroll: boolean; content: OwnContent | null };
export type PreviewEvent = { type: "bochke-preview-ready" } | { type: "bochke-preview-tap"; part: string };

function hasType(value: unknown, types: string[]): boolean {
  return typeof value === "object" && value !== null && types.includes(String((value as { type?: unknown }).type));
}

export function isPreviewUpdate(value: unknown): value is PreviewUpdate {
  return hasType(value, ["bochke-preview"]);
}

export function isPreviewEvent(value: unknown): value is PreviewEvent {
  return hasType(value, ["bochke-preview-ready", "bochke-preview-tap"]);
}
