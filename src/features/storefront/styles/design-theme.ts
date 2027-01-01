// A design turned into what the page needs: CSS variables and the attributes the style sheets read.
import type { CSSProperties } from "react";
import type { StoreDesign } from "../../stores/design";
import type { PublicStore } from "../../stores/types";
import { designColors } from "../colors";
import { designOf } from "../look";
import { fontPairs } from "./fonts";

// Photos, buttons, small controls.
const corners: Record<StoreDesign["corners"], [string, string, string]> = {
  square: ["0px", "0px", "0px"],
  soft: ["0.625rem", "0.5rem", "0.5rem"],
  round: ["1.25rem", "999px", "0.875rem"],
};
const spaces: Record<StoreDesign["spacing"], string> = { compact: "0.8", normal: "1", airy: "1.3" };
const ratios: Record<StoreDesign["photoRatio"], string> = { tall: "3 / 4", portrait: "4 / 5", square: "1 / 1" };

export function designStyle(design: StoreDesign): CSSProperties {
  const colors = designColors(design.palette);
  const font = fontPairs[design.fonts];
  const [radius, buttonRadius, controlRadius] = corners[design.corners];

  return {
    colorScheme: colors.dark ? "dark" : "light",
    "--s-bg": colors.background,
    "--s-surface": colors.surface,
    "--s-ink": colors.ink,
    "--s-muted": colors.muted,
    "--s-line": colors.line,
    "--s-accent": colors.accent,
    "--s-on-accent": colors.onAccent,
    "--s-accent-text": colors.accentText,
    "--s-soft": colors.soft,
    "--s-on-soft": colors.onSoft,
    "--s-on-soft-muted": colors.onSoftMuted,
    "--s-foot": colors.foot,
    "--s-on-foot": colors.onFoot,
    "--s-tile": colors.tile,
    "--s-error": colors.error,
    "--s-display": font.display,
    "--s-body": font.body,
    "--s-weight": String(font.weight),
    "--s-tracking": `${font.tracking}em`,
    "--s-scale": String(font.scale),
    "--s-scale-arabic": String(font.arabicScale),
    "--s-case": font.upper ? "uppercase" : "none",
    // How wide a word can be drawn: capitals in a wide face need more room.
    "--s-fit": font.upper ? "108" : "150",
    "--s-blend": colors.dark ? "normal" : "multiply",
    "--s-stretch": font.stretch ?? "100%",
    "--s-radius": radius,
    "--s-button-radius": buttonRadius,
    "--s-control-radius": controlRadius,
    "--s-space": spaces[design.spacing],
    "--s-ratio": ratios[design.photoRatio],
  } as CSSProperties;
}

// The classes of <html> and the attributes of <body> for a store, or for an unknown address.
export function storeFrame(store: PublicStore | undefined) {
  const design = designOf(store ?? { style: "nordic", accent: null, design: null });

  return {
    className: fontPairs[design.fonts].className,
    body: {
      "data-header": design.header,
      "data-cards": design.cards,
      "data-fit": design.photoFit,
      "data-corners": design.corners,
      style: designStyle(design),
    },
  };
}
