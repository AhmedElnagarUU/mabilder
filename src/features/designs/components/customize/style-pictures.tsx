// Small drawings of the ways a part can look, in the store's own colours and photos.
import type { ReactNode } from "react";
import type { DesignPalette, StoreDesign } from "@/features/stores/design";
import { readableTextColor } from "@/features/storefront/colors";

export type Look = { palette: DesignPalette; photos: string[] };

function Frame({ look, className = "", children }: { look: Look; className?: string; children: ReactNode }) {
  return (
    <span aria-hidden className={`block h-20 overflow-hidden rounded-xl ${className}`} style={{ background: look.palette.background, color: look.palette.ink }}>
      {children}
    </span>
  );
}

function Photo({ look, at = 0, className = "" }: { look: Look; at?: number; className?: string }) {
  const url = look.photos[at % Math.max(1, look.photos.length)];
  return <span className={`block bg-current/15 bg-cover bg-center ${className}`} style={url ? { backgroundImage: `url("${encodeURI(url)}")` } : undefined} />;
}

function Line({ className = "w-1/2" }: { className?: string }) {
  return <span className={`block h-[3px] shrink-0 rounded-full bg-current ${className}`} />;
}

const menuLines = <span className="grid gap-[3px]">{[0, 1].map((line) => <span key={line} className="block h-[2px] w-3 bg-current" />)}</span>;
const bag = <span className="block h-2.5 w-2 border-[1.5px] border-current" />;
const nameLine = <span className="block h-1.5 w-8 rounded-full bg-current" />;

export function HeaderPicture({ header, look }: { header: StoreDesign["header"]; look: Look }) {
  const atStart = header === "classic" || header === "boxed";
  const row = (
    <span className={`flex h-6 items-center justify-between gap-2 px-2 ${header === "boxed" ? "mx-1.5 mt-1 h-5! rounded-md bg-white text-neutral-800 shadow-md" : ""}`}>
      {atStart ? <>{nameLine}<span className="flex-1" />{menuLines}{bag}</> : <>{menuLines}{nameLine}{bag}</>}
    </span>
  );

  if (header === "overlay") {
    return <Frame look={look} className="relative"><Photo look={look} className="h-full brightness-75" /><span className="absolute inset-x-0 top-0 text-white">{row}</span></Frame>;
  }

  const band = header === "band" ? { background: look.palette.accent, color: readableTextColor(look.palette.accent) } : undefined;
  return <Frame look={look}><span className="block" style={band}>{row}</span><Photo look={look} className="mx-1.5 mt-1.5 h-full" /></Frame>;
}

export function CategoriesPicture({ shape, look }: { shape: StoreDesign["categories"]; look: Look }) {
  const photo = { tiles: "h-11 rounded-sm", circles: "aspect-square rounded-full", arches: "h-11 rounded-t-full" }[shape];

  return (
    <Frame look={look} className="p-2">
      <Line className="mb-2 w-1/3" />
      <span className="grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((index) => <span key={index} className="grid justify-items-center gap-1"><Photo look={look} at={index} className={`w-full ${photo}`} /><Line className="w-3/4" /></span>)}
      </span>
    </Frame>
  );
}

function Tile({ look, at, photo = "h-6", className = "" }: { look: Look; at: number; photo?: string; className?: string }) {
  return <span className={`block ${className}`}><Photo look={look} at={at} className={`mb-1 w-full ${photo}`} /><Line /></span>;
}

export function GridPicture({ grid, look }: { grid: StoreDesign["grid"]; look: Look }) {
  const tiles = (count: number, photo?: string) => Array.from({ length: count }, (_, index) => <Tile key={index} look={look} at={index} photo={photo} />);

  switch (grid) {
    case "even":
      return <Frame look={look} className="p-1.5"><span className="grid grid-cols-2 gap-1.5">{tiles(4)}</span></Frame>;
    case "lead":
    case "mosaic":
      return <Frame look={look} className="p-1.5"><Tile look={look} at={0} photo="h-8" className="mb-1.5" /><span className="grid grid-cols-2 gap-1.5">{[1, 2].map((at) => <Tile key={at} look={look} at={at} />)}</span></Frame>;
    case "large":
      return <Frame look={look} className="p-1.5"><Tile look={look} at={0} photo="h-14" /></Frame>;
    case "rail":
      return <Frame look={look} className="p-1.5"><Line className="mb-2 w-1/3" /><span className="flex gap-1.5">{[0, 1, 2].map((at) => <Tile key={at} look={look} at={at} photo="h-10" className="w-[55%] shrink-0" />)}</span></Frame>;
    case "tiles":
      return <Frame look={look}><span className="grid h-full grid-cols-2 gap-px">{[0, 1, 2, 3].map((at) => <Photo key={at} look={look} at={at} />)}</span></Frame>;
    case "ruled":
      return <Frame look={look}><span className="grid h-full grid-cols-2">{[0, 1, 2, 3].map((at) => <span key={at} className="border border-current/60 p-1"><Tile look={look} at={at} photo="h-5" /></span>)}</span></Frame>;
    case "wall":
      return <Frame look={look} className="flex items-center gap-2 p-2"><Photo look={look} className="h-14 w-3/5 border-[3px] border-[#a8823f]" /><Photo look={look} at={1} className="h-9 w-2/5 border-[3px] border-[#1a1613]" /></Frame>;
    case "stagger":
      return <Frame look={look} className="grid grid-cols-2 gap-1.5 p-1.5"><Tile look={look} at={0} photo="h-12" /><Tile look={look} at={1} photo="h-12" className="mt-3" /></Frame>;
    case "list":
    case "rows":
      return (
        <Frame look={look} className="px-1.5">
          {[0, 1, 2].map((at) => (
            <span key={at} className="flex h-1/3 items-center gap-1.5 border-b border-current/25">
              {grid === "list" ? <span className="block h-2 w-2 shrink-0 border border-current" /> : null}
              <Photo look={look} at={at} className={`h-[75%] shrink-0 ${grid === "list" ? "w-5" : "w-7"}`} />
              <Line className="w-1/3" />
              <Line className="ms-auto w-3" />
            </span>
          ))}
        </Frame>
      );
  }
}

export function CardPicture({ card, look }: { card: StoreDesign["cards"]; look: Look }) {
  const words = <><Line className="w-1/2" /><Line className="w-1/4 opacity-60" /></>;

  switch (card) {
    case "clean":
      return <Frame look={look} className="p-1.5"><Photo look={look} className="mb-1.5 h-12" /><span className="grid gap-1">{words}</span></Frame>;
    case "centered":
      return <Frame look={look} className="p-1.5"><Photo look={look} className="mb-1.5 h-12" /><span className="grid justify-items-center gap-1">{words}</span></Frame>;
    case "framed":
      return <Frame look={look} className="p-1.5"><span className="block h-full border border-current/50"><Photo look={look} className="mb-1.5 h-11" /><span className="grid gap-1 px-1.5">{words}</span></span></Frame>;
    case "quick":
      return <Frame look={look} className="p-1.5"><Photo look={look} className="mb-1.5 h-12" /><span className="flex items-start justify-between"><span className="grid flex-1 gap-1">{words}</span><span className="h-3.5 w-3.5 rounded-full" style={{ background: look.palette.accent }} /></span></Frame>;
    case "overlay":
      return <Frame look={look} className="relative"><Photo look={look} className="h-full" /><span className="absolute inset-x-0 bottom-0 grid h-10 content-end gap-1 bg-linear-to-t from-black/80 to-transparent p-2 text-white">{words}</span></Frame>;
    case "line":
      return <Frame look={look} className="p-1.5"><Photo look={look} className="mb-2.5 h-13" /><span className="flex justify-between">{words}</span></Frame>;
    case "arched":
      return <Frame look={look} className="p-1.5"><Photo look={look} className="mx-auto mb-2.5 h-13 w-3/4 rounded-t-full" /><span className="flex justify-between">{words}</span></Frame>;
    case "blocks":
      return <Frame look={look}><Photo look={look} className="h-13" /><span className="flex h-full justify-between p-2.5" style={{ background: look.palette.accent, color: readableTextColor(look.palette.accent) }}>{words}</span></Frame>;
  }
}
