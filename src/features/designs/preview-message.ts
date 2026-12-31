// What the Customize page tells the preview inside it. part: the block of the home page to show, 0 is the first screen.
export type PreviewUpdate = { type: "bochke-preview"; part: number | null };

export function isPreviewUpdate(value: unknown): value is PreviewUpdate {
  return typeof value === "object" && value !== null && (value as PreviewUpdate).type === "bochke-preview";
}
