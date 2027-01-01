import type { Group } from "./page-draft";

// Goes to a box of the form, or to its group when the page has no such box.
export function focusField(field: string, group: Group): void {
  const spot = document.querySelector(`[data-field="${field}"]`) ?? document.querySelector(`[data-group="${group}"]`);
  const box = spot?.querySelector<HTMLElement>("input:not([type=file]), textarea");
  // Photos are added with a button.
  const button = spot?.querySelector<HTMLElement>("button:not(:disabled)");
  const hasPhotos = spot?.querySelector("input[type=file]");

  (hasPhotos || !spot?.matches("[data-field]") ? button : (box ?? button))?.focus({ preventScroll: true });
  spot?.scrollIntoView({ block: "center" });
}
