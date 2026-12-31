// The ready looks. Each is a complete design, drawn by the same parts as a design made for one store.
import type { StoreDesign } from "./design";
import type { StoreStyle } from "./types";

type Flow = ("categories" | "products" | "featured")[];
// flow: the home page under the first screen, as far as the store has something to show there.
type ReadyDesign = { design: Omit<StoreDesign, "name" | "sections">; flow: Flow };

const browse: Flow = ["categories", "products", "featured"];
const goodsFirst: Flow = ["products", "categories"];
const storyFirst: Flow = ["featured", "products"];

const standard = {
  spacing: "normal", photoFit: "fill", photoRatio: "portrait", corners: "square", grid: "even", cards: "clean", categories: "tiles",
} as const;

function palette(background: string, ink: string, accent: string, soft: string): StoreDesign["palette"] {
  return { background, ink, accent, soft };
}

export const readyDesigns: Record<StoreStyle, ReadyDesign> = {
  atelier: {
    flow: browse,
    design: { ...standard, palette: palette("#ffffff", "#1c1a18", "#1c1a18", "#f3eee8"), fonts: "fashion", header: "overlay", hero: "cover", photoRatio: "tall", spacing: "airy" },
  },
  linen: {
    flow: browse,
    design: { ...standard, palette: palette("#faf7f2", "#2b2420", "#5b4636", "#ece3d7"), fonts: "didone", header: "classic", hero: "split", corners: "soft", categories: "arches" },
  },
  studio: {
    flow: goodsFirst,
    design: { ...standard, palette: palette("#ffffff", "#0b0b0b", "#0b0b0b", "#f0f0f0"), fonts: "grotesk", header: "classic", hero: "wordmark" },
  },
  noir: {
    flow: browse,
    design: { ...standard, palette: palette("#12100e", "#f3ede4", "#c8a877", "#211c18"), fonts: "didone", header: "overlay", hero: "cover", cards: "centered", categories: "circles", spacing: "airy" },
  },
  oud: {
    flow: storyFirst,
    design: { ...standard, palette: palette("#fbf6f2", "#2a0f14", "#5a1220", "#f1e2da"), fonts: "fashion", header: "centered", hero: "split", cards: "centered", corners: "soft" },
  },
  pearl: {
    flow: goodsFirst,
    design: { ...standard, palette: palette("#fcfcfb", "#23262b", "#23262b", "#e9edf0"), fonts: "fashion", header: "centered", hero: "editorial", cards: "centered", photoRatio: "square", spacing: "airy" },
  },
  glow: {
    flow: browse,
    design: { ...standard, palette: palette("#fffaf7", "#33211c", "#8a3d2b", "#f8e8df"), fonts: "soft", header: "boxed", hero: "card", cards: "framed", corners: "round", categories: "circles" },
  },
  botanica: {
    flow: browse,
    design: { ...standard, palette: palette("#f8f9f4", "#1d2a20", "#2f4a36", "#e3e9da"), fonts: "literary", header: "classic", hero: "split", cards: "framed", corners: "soft", categories: "circles" },
  },
  blush: {
    flow: browse,
    design: { ...standard, palette: palette("#ffffff", "#2a1420", "#b8245a", "#fbe6ec"), fonts: "geometric", header: "boxed", hero: "card", cards: "quick", corners: "round", categories: "circles", photoRatio: "square" },
  },
  nordic: {
    flow: browse,
    design: { ...standard, palette: palette("#f8f7f5", "#22252a", "#22252a", "#e9e7e2"), fonts: "clean", header: "overlay", hero: "cover", photoRatio: "square", grid: "lead" },
  },
  hearth: {
    flow: storyFirst,
    design: { ...standard, palette: palette("#fbf8f3", "#2a211a", "#8f4422", "#efe5d6"), fonts: "literary", header: "centered", hero: "editorial" },
  },
  market: {
    flow: browse,
    design: { ...standard, palette: palette("#ffffff", "#14261a", "#1c6b3a", "#ecf5e7"), fonts: "rounded", header: "classic", hero: "card", cards: "quick", corners: "round", categories: "circles", photoRatio: "square", spacing: "compact" },
  },
  cocoa: {
    flow: goodsFirst,
    design: { ...standard, palette: palette("#fdf8f2", "#3a1c12", "#6b2c17", "#f4e1d0"), fonts: "soft", header: "centered", hero: "split", cards: "centered", corners: "round", categories: "arches", photoRatio: "square" },
  },
  roast: {
    flow: storyFirst,
    design: { ...standard, palette: palette("#f6f1ea", "#1f1712", "#a8431b", "#e6dacb"), fonts: "grotesk", header: "classic", hero: "wordmark", corners: "soft" },
  },
  pulse: {
    flow: browse,
    design: { ...standard, palette: palette("#ffffff", "#0d0f10", "#b4d900", "#f0f1f2"), fonts: "sport", header: "overlay", hero: "cover", grid: "rail" },
  },
  circuit: {
    flow: goodsFirst,
    design: { ...standard, palette: palette("#f7f8fa", "#0f1420", "#1f5eff", "#e7ebf2"), fonts: "tech", header: "classic", hero: "product", cards: "framed", corners: "soft", photoRatio: "square" },
  },
  pop: {
    flow: browse,
    design: { ...standard, palette: palette("#fffdf8", "#1f2a44", "#ff6b4a", "#ffedcf"), fonts: "rounded", header: "boxed", hero: "card", cards: "quick", corners: "round", categories: "circles", photoRatio: "square" },
  },
  bloom: {
    flow: goodsFirst,
    design: { ...standard, palette: palette("#fffbfa", "#2b2326", "#9c3a55", "#f5e6e4"), fonts: "literary", header: "centered", hero: "duo", cards: "centered", corners: "soft", categories: "arches" },
  },
  paper: {
    flow: storyFirst,
    design: { ...standard, palette: palette("#faf8f3", "#1e2433", "#1f3a5f", "#ebe5d7"), fonts: "literary", header: "centered", hero: "split", cards: "clean" },
  },
  paws: {
    flow: browse,
    design: { ...standard, palette: palette("#ffffff", "#1d2b33", "#f08a24", "#e6f1f3"), fonts: "rounded", header: "classic", hero: "split", cards: "framed", corners: "round", categories: "circles", photoRatio: "square" },
  },
};
