import { getTranslations } from "next-intl/server";
import { storeStyles, type StoreStyle } from "@/features/stores/types";

// Drawings of the three store looks. Their colours belong to the stores, not to this app.
const garments = {
  dress: "M26 8h12l-3 14 15 38H14l15-38Z",
  bag: "M22 26v-4a10 10 0 0 1 20 0v4h6l3 32H13l3-32Zm5 0h10v-4a5 5 0 0 0-10 0Z",
  bottle: "M27 10h10v10h-2v4a12 12 0 0 1 7 11v21a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4V35a12 12 0 0 1 7-11v-4h-2Z",
};

function ProductShot({ shape, className }: { shape: keyof typeof garments; className: string }) {
  return (
    <span className={`grid place-items-center overflow-hidden ${className}`}>
      <svg viewBox="0 0 64 64" className="h-4/5 w-4/5" fill="currentColor">
        <path d={garments[shape]} fillRule="evenodd" />
      </svg>
    </span>
  );
}

type ScreenText = { storeName: string; headline: string; button: string };

function AtelierScreen({ storeName, headline, button }: ScreenText) {
  return (
    <span className="flex h-full flex-col gap-1.5 bg-[#f3eee4] p-2 font-serif text-[#211c17]">
      <span className="truncate border-b border-[#cfc5b4] pb-1 text-[11px] sm:text-sm">{storeName}</span>
      <span className="text-lg leading-none sm:text-2xl">{headline}</span>
      <ProductShot shape="dress" className="min-h-0 flex-1 bg-[#d8cbb8] text-[#6f3521]" />
      <span className="self-start border-b border-current text-[8px] tracking-widest text-[#6f3521] uppercase sm:text-[10px]">
        {button}
      </span>
      <span className="grid grid-cols-2 gap-1">
        <ProductShot shape="bag" className="aspect-[3/4] bg-[#e6ddce] text-[#8a7a66]" />
        <ProductShot shape="bottle" className="aspect-[3/4] bg-[#e6ddce] text-[#8a7a66]" />
      </span>
    </span>
  );
}

function PopScreen({ storeName, headline, button }: ScreenText) {
  return (
    <span className="flex h-full flex-col gap-1.5 bg-[#fff5e4] p-2 font-black text-[#1d1330]">
      <span className="truncate rounded-full border-2 border-[#1d1330] bg-white px-2 text-[10px] sm:text-xs">
        {storeName}
      </span>
      <span className="flex min-h-0 flex-1 flex-col items-start justify-center gap-1.5 rounded-2xl bg-[#ff5436] p-2 text-black">
        <span className="text-lg leading-none sm:text-2xl">{headline}</span>
        <span className="rounded-full border-2 border-[#1d1330] bg-white px-1.5 text-[8px] sm:text-[10px]">
          {button}
        </span>
      </span>
      <span className="grid grid-cols-2 gap-1">
        <ProductShot shape="bag" className="aspect-square rounded-xl bg-[#ffd84d]" />
        <ProductShot shape="dress" className="aspect-square rounded-xl bg-[#cdb9ff]" />
        <ProductShot shape="bottle" className="aspect-square rounded-xl bg-[#b5ecd2]" />
        <ProductShot shape="bag" className="aspect-square rounded-xl bg-[#ffc2d4]" />
      </span>
    </span>
  );
}

function NoirScreen({ storeName, headline, button }: ScreenText) {
  return (
    <span className="flex h-full flex-col items-center gap-1.5 bg-[#0c0b0d] p-2 text-center font-serif text-[#f2ece1]">
      <span className="w-full truncate border-b border-[#37322c] pb-1 text-[9px] tracking-[0.18em] uppercase sm:text-xs">
        {storeName}
      </span>
      <span className="mt-1 h-px w-6 bg-[#c9a96e]" />
      <span className="text-base leading-tight sm:text-2xl">{headline}</span>
      <span className="bg-[#c9a96e] px-2 py-0.5 text-[7px] tracking-widest text-[#15110a] uppercase sm:text-[10px]">
        {button}
      </span>
      <span className="flex min-h-0 w-full flex-1 border border-[#37322c] p-1">
        <ProductShot shape="bottle" className="h-full w-full bg-[#1d1a20] text-[#c9a96e]" />
      </span>
      <span className="h-1 w-1/2 bg-[#f2ece1]/70" />
      <span className="h-1 w-1/4 bg-[#c9a96e]" />
    </span>
  );
}

const screens: Record<StoreStyle, (text: ScreenText) => React.ReactNode> = {
  atelier: AtelierScreen,
  pop: PopScreen,
  noir: NoirScreen,
};

export async function PhonePreviews() {
  const t = await getTranslations("landing.hero.preview");
  const styles = await getTranslations("shop.styles");
  const text = { storeName: t("storeName"), headline: t("headline"), button: t("button") };

  return (
    <ul aria-label={t("label")} className="mx-auto grid max-w-2xl grid-cols-3 items-start gap-2 sm:gap-6">
      {storeStyles.map((style) => {
        const Screen = screens[style];

        return (
          <li key={style} className={`min-w-0 text-center ${style === "pop" ? "sm:-mt-6" : ""}`}>
            <span
              aria-hidden
              className="block aspect-[9/18] overflow-hidden rounded-[1.25rem] border-4 border-[#26262b] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)] sm:rounded-[2rem] sm:border-[6px]"
            >
              <Screen {...text} />
            </span>
            <span className="mt-2 block text-sm text-soft">{styles(`${style}.name`)}</span>
          </li>
        );
      })}
    </ul>
  );
}
