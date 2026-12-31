// Keeps text readable whatever accent the owner picks. Colours are "#rrggbb".
import type { DesignPalette } from "../stores/design";

const MIN_CONTRAST = 4.5;

function channels(hex: string): number[] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

function luminance(hex: string): number {
  const [red, green, blue] = channels(hex).map((value) => {
    const share = value / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

// The text colour to use on top of a filled background.
export function readableTextColor(background: string): "#000000" | "#ffffff" {
  return contrastRatio(background, "#000000") >= contrastRatio(background, "#ffffff")
    ? "#000000"
    : "#ffffff";
}

function mix(color: string, target: string, share: number): string {
  const to = channels(target);
  const mixed = channels(color).map((value, index) => Math.round(value + (to[index] - value) * share));

  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

// The accent as text on the page background: moved towards black or white until it can be read.
export function accentTextColor(accent: string, background: string): string {
  const target = readableTextColor(background);

  for (let step = 0; step < 10; step += 1) {
    const color = mix(accent, target, step / 10);

    if (contrastRatio(color, background) >= MIN_CONTRAST) {
      return color;
    }
  }

  return target;
}

// Moves a colour towards black or white until it can be read on every one of the backgrounds.
function readableOn(color: string, backgrounds: string[]): string {
  const target = readableTextColor(backgrounds[0]);

  for (let step = 0; step < 10; step += 1) {
    const candidate = mix(color, target, step / 10);

    if (backgrounds.every((background) => contrastRatio(candidate, background) >= MIN_CONTRAST)) {
      return candidate;
    }
  }

  return target;
}

// A light version of a colour: photos taken on white blend into it without getting dark.
function lightTile(color: string): string {
  for (let step = 0; step < 10; step += 1) {
    const candidate = mix(color, "#ffffff", step / 10);

    if (luminance(candidate) >= 0.68) {
      return candidate;
    }
  }

  return "#ffffff";
}

export type DesignColors = ReturnType<typeof designColors>;

// Every colour a designed store uses, derived from its four. Each text colour can be read on its background.
export function designColors(palette: DesignPalette) {
  const { background, accent, highlight } = palette;
  // Away from the text colour, so whatever reads on the background also reads on the surface.
  const away = readableTextColor(background) === "#000000" ? "#ffffff" : "#000000";
  const surface = mix(background, away, 0.35);
  const ink = readableOn(palette.ink, [background, surface]);
  const tints = [highlight, mix(highlight, background, 0.55), mix(accent, background, 0.72), mix(ink, background, 0.88)];

  return {
    background,
    surface,
    ink,
    muted: readableOn(mix(ink, background, 0.35), [background, surface]),
    line: mix(background, ink, 0.22),
    accent,
    onAccent: readableTextColor(accent),
    highlight,
    onHighlight: readableTextColor(highlight),
    accentText: readableOn(accent, [background, surface]),
    error: readableOn(away === "#ffffff" ? "#a3120a" : "#ff9d92", [background, surface]),
    tints: tints.map((tint) => ({ fill: tint, text: readableTextColor(tint) })),
    tile: lightTile(highlight),
    dark: away === "#000000",
  };
}
