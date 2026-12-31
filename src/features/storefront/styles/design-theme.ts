// A design turned into what the page needs: CSS variables and the attributes the style sheets read.
import type { CSSProperties } from "react";
import type { StoreDesign } from "../../stores/design";
import type { PublicStore } from "../../stores/types";
import { designColors } from "../colors";
import { resolveLook, type Look } from "../look";
import { fontPairs } from "./fonts";
import { accentStyle } from "./theme";

const corners: Record<Look["corners"], [string, string]> = {
  square: ["0px", "0px"],
  soft: ["0.625rem", "0.5rem"],
  round: ["1.5rem", "999px"],
};
const lines: Record<Look["lines"], string> = { none: "0px", hair: "1px", bold: "3px" };
const spaces: Record<Look["spacing"], string> = { compact: "0.65", normal: "1", airy: "1.6" };

// Drawn in the ink colour at a low strength, so small text stays easy to read over it.
function textureUrl(texture: Look["texture"], ink: string): string {
  const drawings: Record<Look["texture"], [number, string] | null> = {
    none: null,
    grain: [
      160,
      `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .22 0'/></filter><rect width='160' height='160' filter='url(#n)'/>`,
    ],
    dots: [18, `<circle cx='3' cy='3' r='1.4' fill='${ink}' opacity='.14'/>`],
    stripes: [14, `<path d='M-2 16L16-2' stroke='${ink}' stroke-width='1.5' opacity='.07'/>`],
    checks: [32, `<path d='M0 0h16v16H0zM16 16h16v16H16z' fill='${ink}' opacity='.035'/>`],
  };
  const drawing = drawings[texture];

  if (!drawing) {
    return "none";
  }

  const [size, shapes] = drawing;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'>${shapes}</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function designStyle(design: StoreDesign): CSSProperties {
  const colors = designColors(design.palette);
  const font = fontPairs[design.fonts];
  const [radius, buttonRadius] = corners[design.corners];
  const tints = Object.fromEntries(
    colors.tints.flatMap((tint, index) => [
      [`--s-tint-${index + 1}`, tint.fill],
      [`--s-on-tint-${index + 1}`, tint.text],
    ]),
  );

  return {
    colorScheme: colors.dark ? "dark" : "light",
    "--s-bg": colors.background,
    "--s-surface": colors.surface,
    "--s-ink": colors.ink,
    "--s-muted": colors.muted,
    "--s-line": design.lines === "none" ? "transparent" : design.lines === "bold" ? colors.ink : colors.line,
    "--s-line-w": lines[design.lines],
    "--s-accent": colors.accent,
    "--s-on-accent": colors.onAccent,
    "--s-accent-text": colors.accentText,
    "--s-highlight": colors.highlight,
    "--s-on-highlight": colors.onHighlight,
    "--s-error": colors.error,
    "--s-tile": colors.tile,
    ...tints,
    // The ready-style parts that had fixed colours read these.
    "--s-pop-ink": colors.ink,
    "--s-pop-paper": colors.background,
    "--s-pop-muted": colors.muted,
    "--s-display": font.display,
    "--s-body": font.body,
    "--s-weight": String(font.weight),
    "--s-wide": String(font.width),
    "--s-case": font.upper ? "uppercase" : "none",
    "--s-radius": radius,
    "--s-button-radius": buttonRadius,
    "--s-space": spaces[design.spacing],
    "--s-texture": textureUrl(design.texture, colors.ink),
  } as CSSProperties;
}

// The classes of <html> and the attributes of <body> for a store, or for an unknown address.
export function storeFrame(store: PublicStore | undefined) {
  const style = store?.style ?? "atelier";

  const look = resolveLook(store ?? { style });
  const { className } = fontPairs[look.fonts];

  if (!store?.design) {
    return {
      className,
      body: { "data-style": style, style: store ? accentStyle(store) : undefined },
    };
  }

  return {
    className,
    body: {
      "data-style": "custom",
      "data-shape": look.photoShape,
      "data-fit": look.photoFit,
      "data-lines": look.lines,
      "data-corners": look.corners,
      "data-texture": look.texture,
      style: designStyle(store.design),
    },
  };
}
