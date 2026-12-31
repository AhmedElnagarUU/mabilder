import type { CSSProperties } from "react";
import type { PublicStore, StoreStyle } from "../../stores/types";
import { accentTextColor, readableTextColor } from "../colors";

// Must match --s-bg in storefront.css.
const backgrounds: Record<StoreStyle, string> = { atelier: "#f3eee4", pop: "#fff5e4", noir: "#0c0b0d" };

// The owner's accent replaces the style's own, with text colours that stay readable.
export function accentStyle(store: PublicStore): CSSProperties | undefined {
  if (!store.accent) {
    return undefined;
  }

  return {
    "--s-accent": store.accent,
    "--s-on-accent": readableTextColor(store.accent),
    "--s-accent-text": accentTextColor(store.accent, backgrounds[store.style]),
  } as CSSProperties;
}
