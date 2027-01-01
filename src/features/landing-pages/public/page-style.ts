// A page's theme turned into what its style sheets read.
import type { CSSProperties } from "react";
import { designColors } from "../../storefront/colors";
import { fontPairs } from "../../storefront/styles/fonts";
import type { PublicPage } from "../types";
import { pageLooks } from "./themes";

export function pageStyle({ theme, accent, locale }: Pick<PublicPage, "theme" | "accent" | "locale">): { className: string; style: CSSProperties } {
  const { palette, fonts } = pageLooks[theme];
  const colors = designColors({ ...palette, accent: accent ?? palette.accent });
  const font = fontPairs[fonts];

  return {
    className: font.className,
    style: {
      colorScheme: colors.dark ? "dark" : "light",
      "--lp-bg": colors.background,
      "--lp-surface": colors.surface,
      "--lp-ink": colors.ink,
      "--lp-muted": colors.muted,
      "--lp-line": colors.line,
      "--lp-accent": colors.accent,
      "--lp-on-accent": colors.onAccent,
      "--lp-accent-text": colors.accentText,
      "--lp-soft": colors.soft,
      "--lp-on-soft": colors.onSoft,
      "--lp-on-soft-muted": colors.onSoftMuted,
      "--lp-error": colors.error,
      "--lp-display": font.display,
      "--lp-body": font.body,
      "--lp-weight": String(font.weight),
      "--lp-tracking": `${font.tracking}em`,
      "--lp-scale": String(locale === "ar" ? font.arabicScale : font.scale),
    } as CSSProperties,
  };
}
