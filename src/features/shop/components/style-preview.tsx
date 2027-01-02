import { useLocale, useTranslations } from "next-intl";
import { lookPicture } from "@/features/stores/look-pictures";
import { readyDesigns } from "@/features/stores/ready-designs";
import { themeExample } from "@/features/stores/theme-examples";
import type { StoreStyle } from "@/features/stores/types";

// The example store of a look, as a phone shows it.
export function StylePreview({ style }: { style: StoreStyle }) {
  const locale = useLocale() === "ar" ? "ar" : "en";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={lookPicture(style, locale)}
      alt=""
      width={390}
      height={640}
      loading="lazy"
      decoding="async"
      className="h-auto w-full rounded-2xl"
      style={{ backgroundColor: readyDesigns[style].design.palette.background }}
    />
  );
}

// Says what the example sells, so that nobody takes its photos for their own.
export function ExampleLabel({ style, className }: { style: StoreStyle; className: string }) {
  const t = useTranslations("shop");
  const example = themeExample(style);

  return example ? <p className={`leading-snug text-muted ${className}`}>{t("styles.exampleOf", { name: t(`categories.${example.category}`) })}</p> : null;
}
