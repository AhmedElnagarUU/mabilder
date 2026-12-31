"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import { designHeroes, type StoreDesign } from "@/features/stores/design";
import { nichePhoto } from "@/features/stores/niches";
import type { StoreCategory } from "@/features/stores/types";
import { checkHero } from "../../check-parts";
import type { OwnContent } from "../../types";
import { cardClass, CardName, PhotoField, TextField } from "./fields";

type Props = {
  content: OwnContent;
  category: StoreCategory;
  products: PublicProduct[];
  defaults: { headline: string; tagline: string; button: string };
  onChange: (changes: Partial<OwnContent>, field?: string) => void;
};

const lines = (
  <span className="flex flex-col gap-1">
    <span className="h-1.5 w-9 rounded-full bg-current" />
    <span className="h-1 w-6 rounded-full bg-current opacity-50" />
  </span>
);

function HeroPicture({ hero, photo, second }: { hero: StoreDesign["hero"]; photo: string; second: string }) {
  const image = (className: string, url = photo) => (
    <span aria-hidden className={`block bg-cover bg-center ${className}`} style={{ backgroundImage: `url("${encodeURI(url)}")` }} />
  );
  const frame = "relative block h-24 overflow-hidden rounded-xl bg-white text-neutral-800";

  switch (hero) {
    case "cover":
      return <span className={frame}>{image("h-full")}<span className="absolute start-2 bottom-2 text-white drop-shadow-[0_1px_2px_#000]">{lines}</span></span>;
    case "card":
      return <span className={`${frame} p-1.5`}>{image("h-full rounded-lg")}<span className="absolute start-3.5 bottom-3.5 text-white drop-shadow-[0_1px_2px_#000]">{lines}</span></span>;
    case "split":
      return <span className={frame}>{image("h-14")}<span className="block p-2">{lines}</span></span>;
    case "editorial":
      return <span className={`${frame} p-2`}><span className="block pb-2">{lines}</span>{image("h-16")}</span>;
    case "duo":
      return <span className={frame}><span className="grid grid-cols-2 gap-0.5">{image("h-14")}{image("h-14", second)}</span><span className="flex justify-center p-2">{lines}</span></span>;
    case "wordmark":
      return <span className={`${frame} p-1.5`}><span className="mx-auto mb-1.5 block h-4 w-4/5 rounded bg-current" />{image("h-16 rounded")}</span>;
    case "product":
      return <span className={`${frame} p-1.5`}>{image("h-12 rounded", second)}<span className="flex items-end justify-between pt-2">{lines}<span className="h-3 w-6 rounded bg-current" /></span></span>;
  }
}

export function FirstScreenTool({ content, category, products, defaults, onChange }: Props) {
  const t = useTranslations("shop.customize.first");
  const { design, headline, tagline, coverUrl } = content;
  const photo = coverUrl ?? nichePhoto(category);
  const second = products.find((product) => product.photos.length > 0)?.photos[0] ?? photo;
  const fits = (hero: StoreDesign["hero"]) => checkHero({ ...design, hero }, products).length === 0;

  return (
    <div className="space-y-4">
      <PhotoField label={t("photo")} url={photo} removeLabel={t("samplePhoto")} onChange={(url) => onChange({ coverUrl: url })} onRemove={coverUrl ? () => onChange({ coverUrl: null }) : undefined} />
      <TextField label={t("title")} value={headline} placeholder={defaults.headline} max={90} onChange={(value) => onChange({ headline: value }, "headline")} />
      <TextField label={t("line")} value={tagline} placeholder={defaults.tagline} max={200} rows={2} onChange={(value) => onChange({ tagline: value }, "tagline")} />
      {design.hero === "product" ? null : (
        <TextField
          label={t("button")}
          value={design.button ?? ""}
          placeholder={defaults.button}
          max={30}
          onChange={(value) => onChange({ design: { ...design, button: value || undefined } }, "button")}
        />
      )}
      <div role="group" aria-label={t("kind")}>
        <p className="mb-2 text-[15px] font-medium text-soft">{t("kind")}</p>
        <div className="grid grid-cols-3 gap-2">
          {designHeroes.map((hero) => (
            <button key={hero} type="button" aria-pressed={design.hero === hero} disabled={!fits(hero)} onClick={() => onChange({ design: { ...design, hero } })} className={cardClass(design.hero === hero)}>
              <HeroPicture hero={hero} photo={photo} second={second} />
              <CardName selected={design.hero === hero}>{t(`kinds.${hero}`)}</CardName>
            </button>
          ))}
        </div>
        {designHeroes.every(fits) ? null : <p className="mt-2 text-[15px] text-muted">{t("needsPhoto")}</p>}
      </div>
    </div>
  );
}
