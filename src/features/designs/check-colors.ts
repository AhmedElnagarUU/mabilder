// Can the four colours be read and told apart, and are they one of the well-known machine looks.
import type { DesignPalette, StoreDesign } from "../stores/design";
import { contrastRatio } from "../storefront/colors";
import { colorDistance, toHsl, type Hsl } from "./color-traits";
import type { Issue } from "./types";

const serifFonts: StoreDesign["fonts"][] = ["couture", "luxe", "bookish", "heritage", "deco"];

export function checkInk({ ink, background }: DesignPalette): Issue[] {
  if (contrastRatio(ink, background) >= 7) {
    return [];
  }

  const message = "The text colour is too faint on the background (needs 7:1). Make ink much darker on a light page, or much lighter on a dark page.";
  return [{ code: "faint_text", path: "design.palette.ink", message }];
}

export function checkVisibleColors(palette: DesignPalette): Issue[] {
  return (["accent", "highlight"] as const)
    .filter((name) => contrastRatio(palette[name], palette.background) < 1.5)
    .map((name) => ({
      code: "invisible_color",
      path: `design.palette.${name}`,
      message: `The ${name} colour disappears into the background. Make it clearly darker or lighter than the background.`,
    }));
}

export function checkTwoColors({ accent, highlight }: DesignPalette): Issue[] {
  if (colorDistance(accent, highlight) >= 45) {
    return [];
  }

  const message = "accent and highlight are almost the same colour. Pick a second colour that is clearly different.";
  return [{ code: "same_colors", path: "design.palette.highlight", message }];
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

function isTerracotta(color: Hsl): boolean {
  return isBetween(color.hue, 5, 38) && isBetween(color.saturation, 0.25, 0.85) && isBetween(color.lightness, 0.18, 0.62);
}

function isAcidOrGold(color: Hsl): boolean {
  const acid = isBetween(color.hue, 65, 115) && color.saturation >= 0.7 && isBetween(color.lightness, 0.4, 0.68);
  const gold = isBetween(color.hue, 35, 55) && isBetween(color.saturation, 0.3, 0.9) && isBetween(color.lightness, 0.35, 0.72);

  return acid || gold;
}

function machineLook(design: StoreDesign): string | null {
  const [background, accent, highlight] = [design.palette.background, design.palette.accent, design.palette.highlight].map(toHsl);
  const serif = serifFonts.includes(design.fonts);

  if (isIndigoLook(background, accent)) {
    return "a purple or indigo accent on a white or black page";
  }

  if (serif && isCream(background) && isTerracotta(accent)) {
    return "a cream page, a serif and a terracotta or brown accent";
  }

  if (serif && background.lightness <= 0.12 && [accent, highlight].some(isAcidOrGold)) {
    return "a black page, a serif and gold or acid green";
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
