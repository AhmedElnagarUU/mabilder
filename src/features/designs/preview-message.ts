// What the Customize page and the preview inside it tell each other.

// part: "logo", "hero", "info", "footer" or the place of a section. covered: how much of the bottom the open settings hide.
export type PreviewView = { part: string | null; label: string; covered: number };
export type PreviewUpdate = { type: "bochke-preview"; view: PreviewView; refresh: boolean; scroll: boolean };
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
