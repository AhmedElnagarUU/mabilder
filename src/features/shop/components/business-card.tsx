import { useTranslations } from "next-intl";
import { nicheThumb } from "@/features/stores/niches";
import type { StoreCategory } from "@/features/stores/types";
import { WarmLink } from "@/shared/i18n/warm-link";
import { buttonClass } from "@/shared/ui/button";
import { businessPath } from "../store-path";

// What the store is about, at the top of My store.
export function BusinessCard({ category }: { category: StoreCategory }) {
  const t = useTranslations("shop");

  return (
    <section className="flex items-center gap-4 rounded-panel border border-accent/60 bg-accent/[0.06] p-3.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={nicheThumb(category)} alt="" width={200} height={200} className="h-[4.5rem] w-[5.5rem] shrink-0 rounded-xl object-cover" />
      <p className="min-w-0 flex-1">
        <span className="block text-[14px] text-muted">{t("business.about")}</span>
        <b className="mt-0.5 block text-lg leading-snug font-medium text-ink">{t(`categories.${category}`)}</b>
      </p>
      <WarmLink href={businessPath} aria-label={`${t("business.change")}: ${t("business.title")}`} className={buttonClass("accent", "md", "min-h-11 shrink-0 px-5! text-base!")}>
        {t("business.change")}
      </WarmLink>
    </section>
  );
}
