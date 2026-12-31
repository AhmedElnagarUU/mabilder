// Can the colours be read and told apart, and are they one of the well-known machine looks.
import type { DesignPalette, StoreDesign } from "../stores/design";
import { contrastRatio } from "../storefront/colors";
import { toHsl, type Hsl } from "./color-traits";
import type { Issue } from "./types";

type ColorIssue = Issue & { code: "faint_text" | "invisible_color" };

const serifFonts: StoreDesign["fonts"][] = ["fashion", "didone", "literary", "soft"];

export function checkInk({ ink, background }: DesignPalette): ColorIssue[] {
  if (contrastRatio(ink, background) >= 7) {
    return [];
  }

  const message = "The text colour is too faint on the background (needs 7:1). Make ink much darker on a light page, or much lighter on a dark page.";
  return [{ code: "faint_text", path: "design.palette.ink", message }];
}

// soft is a quiet page colour, so it may be close to the background. Only the accent has to stand out.
export function checkVisibleColors({ accent, background }: DesignPalette): ColorIssue[] {
  if (contrastRatio(accent, background) >= 1.5) {
    return [];
  }

  const message = "The accent disappears into the background. Make it clearly darker or lighter: it colours buttons and links.";
  return [{ code: "invisible_color", path: "design.palette.accent", message }];
}

export function checkTwoColors({ accent, soft }: DesignPalette): Issue[] {
  if (contrastRatio(accent, soft) >= 1.5) {
    return [];
  }

  const message = "The accent cannot be told from soft (needs 1.5:1). Keep soft quiet and pale and the accent clearly stronger.";
  return [{ code: "same_colors", path: "design.palette.soft", message }];
}

// The colours a page cannot be read with, whoever chose them.
export function checkOwnColors(palette: DesignPalette) {
  return [...checkInk(palette), ...checkVisibleColors(palette)];
}

function isBetween(value: number, low: number, high: number): boolean {
  return value >= low && value <= high;
}

function isIndigoLook(background: Hsl, accent: Hsl): boolean {
  const plain = background.lightness >= 0.93 || background.lightness <= 0.12;
  return plain && isBetween(accent.hue, 235, 290) && accent.saturation >= 0.35;
}

function isCream(color: Hsl): boolean {
  return isBetween(color.hue, 25, 62) && color.saturation >= 0.2 && isBetween(color.lightness, 0.85, 0.975);
}

// Only the bright orange-brown: the dark browns of real goods (leather, chocolate, wood) are fine.
function isTerracotta(color: Hsl): boolean {
  return isBetween(color.hue, 5, 38) && isBetween(color.saturation, 0.45, 0.85) && isBetween(color.lightness, 0.4, 0.62);
}

function isAcid(color: Hsl): boolean {
  return isBetween(color.hue, 65, 115) && color.saturation >= 0.7 && isBetween(color.lightness, 0.4, 0.68);
}

// None of the ready looks may fall under these rules.
function machineLook(design: StoreDesign): string | null {
  const [background, accent] = [design.palette.background, design.palette.accent].map(toHsl);
  const serif = serifFonts.includes(design.fonts);

  if (isIndigoLook(background, accent)) {
    return "a purple or indigo accent on a white or black page";
  }

  if (serif && isCream(background) && isTerracotta(accent)) {
    return "a cream page, a serif and a terracotta accent";
  }

  if (serif && background.lightness <= 0.12 && isAcid(accent)) {
    return "a black page, a serif and acid green";
  }

  return null;
}

export function checkMachineLook(design: StoreDesign): Issue[] {
  const look = machineLook(design);

  if (!look) {
    return [];
  }

  const message = `This is ${look}: thousands of machine-made pages look like that. Take the colours from something real in this shop (its goods, place, packaging) and change the page colour or the accent.`;
  return [{ code: "generic_look", path: "design.palette", message }];
}
