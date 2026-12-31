// Which parts a store is drawn with: its design, or else the parts of its ready style.
import type { StoreDesign } from "../stores/design";
import type { StoreStyle } from "../stores/types";

export type Look = Omit<StoreDesign, "name" | "palette"> & {
  custom: boolean;
};

const readyLooks: Record<StoreStyle, Omit<Look, "custom" | "sections">> = {
  atelier: {
    fonts: "couture",
    header: "line",
    hero: "editorial",
    cards: "caption",
    grid: "staggered",
    corners: "square",
    lines: "hair",
    spacing: "normal",
    texture: "none",
    photoShape: "plain",
    photoFit: "fill",
  },
  pop: {
    fonts: "playful",
    header: "pill",
    hero: "blocks",
    cards: "sticker",
    grid: "color-blocks",
    corners: "round",
    lines: "bold",
    spacing: "normal",
    texture: "none",
    photoShape: "plain",
    photoFit: "fill",
  },
  noir: {
    fonts: "luxe",
    header: "centered",
    hero: "cinema",
    cards: "boxed",
    grid: "spotlight",
    corners: "square",
    lines: "hair",
    spacing: "normal",
    texture: "none",
    photoShape: "plain",
    photoFit: "fill",
  },
};

export function resolveLook(store: { style: StoreStyle; design?: StoreDesign | null }): Look {
  if (!store.design) {
    return { custom: false, ...readyLooks[store.style], sections: [{ type: "products" }] };
  }

  const { fonts, header, hero, cards, grid, corners, lines, spacing, texture, photoShape, photoFit, sections } = store.design;

  return { custom: true, fonts, header, hero, cards, grid, corners, lines, spacing, texture, photoShape, photoFit, sections };
}
