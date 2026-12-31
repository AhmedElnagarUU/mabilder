// Is the design too close to the look of another store. Never says which store.
import { designChoiceNames, type DesignChoices, type StoreDesign } from "../stores/design";
import { hueDistance } from "./color-traits";
import type { Issue } from "./types";

export const TOO_CLOSE = "too_close";

function sharedChoices(design: StoreDesign, other: DesignChoices) {
  return designChoiceNames.filter((name) => design[name] === other[name]);
}

function isTooClose(design: StoreDesign, other: DesignChoices): boolean {
  const shared = sharedChoices(design, other);
  const sameBones = (["hero", "header", "cards", "grid", "fonts"] as const).every((name) => shared.includes(name));

  return sameBones || (shared.length >= 7 && hueDistance(design.palette.accent, other.accent) < 25);
}

export function checkOtherStores(design: StoreDesign, others: DesignChoices[]): Issue[] {
  const close = others.find((other) => isTooClose(design, other));

  if (!close) {
    return [];
  }

  const message = `Too close to another store's design: the same ${sharedChoices(design, close).join(", ")}. Change several of these (hero, fonts, header and cards first) and move the accent to a clearly different colour.`;
  return [{ code: TOO_CLOSE, path: "design", message }];
}
