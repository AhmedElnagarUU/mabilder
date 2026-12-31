// A small drawing of a ready look: its colours, first screen, corners and kind of letters.
import type { StoreDesign } from "@/features/stores/design";
import { nicheThumb } from "@/features/stores/niches";
import { readyDesigns } from "@/features/stores/ready-designs";
import type { StoreCategory, StoreStyle } from "@/features/stores/types";

const radius: Record<StoreDesign["corners"], string> = { square: "0", soft: "3px", round: "8px" };
const serifFonts: StoreDesign["fonts"][] = ["fashion", "didone", "literary", "soft"];

export function StylePreview({ style, category, storeName }: { style: StoreStyle; category: StoreCategory; storeName: string }) {
  const { palette, corners, fonts, hero, header } = readyDesigns[style].design;
  const photo = nicheThumb(category);
  const inset = hero !== "cover" && hero !== "split" && hero !== "duo";
  const nameClass = `block truncate px-1.5 py-1 text-[11px] ${serifFonts.includes(fonts) ? "font-serif" : "font-semibold"} ${
    header === "classic" || header === "boxed" ? "text-start" : "text-center"
  }`;

  return (
    <span aria-hidden className="block overflow-hidden rounded-xl pb-2" style={{ background: palette.background, color: palette.ink }}>
      <span className="block h-1.5" style={{ background: palette.ink }} />
      <span dir="auto" className={nameClass}>
        {storeName}
      </span>
      <span className={`block ${inset ? "px-1.5" : ""}`}>
        <span className={hero === "split" || hero === "duo" ? "grid grid-cols-2" : "block"} style={{ background: palette.soft }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" loading="lazy" className="h-16 w-full object-cover" style={{ borderRadius: inset ? radius[corners] : 0 }} />
        </span>
      </span>
      <span className="mx-auto mt-1.5 block h-2.5 w-1/2" style={{ background: palette.accent, borderRadius: corners === "round" ? "99px" : radius[corners] }} />
      <span className="mt-1.5 grid grid-cols-2 gap-1.5 px-1.5">
        <span className="block h-9" style={{ background: palette.soft, borderRadius: radius[corners] }} />
        <span className="block h-9" style={{ background: palette.soft, borderRadius: radius[corners] }} />
      </span>
    </span>
  );
}
