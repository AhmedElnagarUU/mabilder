// Which photo sizes a browser may choose from, and how wide a photo is drawn.
import { OWN_PHOTOS, ownPhotoPath } from "../uploads/own-photo";
import type { StoreDesign } from "../stores/design";

// Set in next.config.ts too: the image tool refuses any other width.
const WIDTHS = [256, 640, 1080];
// The browser makes photos at most this wide before they are uploaded.
const FULL_WIDTH = 1600;

// undefined for a photo on another site: it is shown as it is.
export function photoSrcSet(src: string): string | undefined {
  const path = src.startsWith(OWN_PHOTOS) ? src : ownPhotoPath(src);

  return path
    ? [...WIDTHS.map((width) => `/_next/image?url=${encodeURIComponent(path)}&w=${width}&q=75 ${width}w`), `${src} ${FULL_WIDTH}w`].join(", ")
    : undefined;
}

const fixedSizes: Partial<Record<StoreDesign["grid"], string>> = {
  large: "(min-width: 768px) 33vw, 100vw",
  list: "7rem",
  rail: "(min-width: 768px) 24vw, 64vw",
  rows: "(min-width: 768px) 33vw, 6rem",
  wall: "(min-width: 768px) 42vw, 100vw",
};
const unevenGrids: StoreDesign["grid"][] = ["lead", "mosaic", "tiles"];

export function cardSizes(grid: StoreDesign["grid"], index: number, count: number): string {
  const uneven = unevenGrids.includes(grid);
  const wide = index === 0 && (count === 1 || (uneven && count % 2 === 1));

  return fixedSizes[grid] ?? `(min-width: 1024px) ${uneven ? 50 : 33}vw, ${wide ? 100 : 50}vw`;
}
