// The six looks of a landing page: four colours and a font pair each. Every other colour is worked out from these.
import type { StoreDesign, DesignPalette } from "../../stores/design";
import { readableTextColor } from "../../storefront/colors";
import type { PageTheme } from "../types";

export type PageLook = { palette: DesignPalette; fonts: StoreDesign["fonts"] };

export const pageLooks: Record<PageTheme, PageLook> = {
  sand: { palette: { background: "#f1ece1", ink: "#24211b", accent: "#2f4272", soft: "#dfd5c0" }, fonts: "literary" },
  ink: { palette: { background: "#14171c", ink: "#eef0f2", accent: "#f2c230", soft: "#242a33" }, fonts: "tech" },
  rose: { palette: { background: "#fbf3f2", ink: "#3b1824", accent: "#a3214b", soft: "#f2dad8" }, fonts: "didone" },
  forest: { palette: { background: "#f3f5ee", ink: "#15271d", accent: "#1d6440", soft: "#d7e3cd" }, fonts: "soft" },
  sky: { palette: { background: "#ffffff", ink: "#0e1e33", accent: "#0a58c4", soft: "#dfebf8" }, fonts: "grotesk" },
  sunset: { palette: { background: "#fff9f1", ink: "#2c1610", accent: "#cf3415", soft: "#ffdeb3" }, fonts: "rounded" },
};

// For the colour swatches in the dashboard.
export const pageThemeColors = Object.fromEntries(
  Object.entries(pageLooks).map(([theme, { palette }]) => [theme, { ...palette, onAccent: readableTextColor(palette.accent) }]),
) as Record<PageTheme, { background: string; ink: string; accent: string; soft: string; onAccent: string }>;
