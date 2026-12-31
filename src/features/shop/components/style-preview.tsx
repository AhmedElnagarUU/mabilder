import { useLocale } from "next-intl";
import { lookPicture } from "@/features/stores/look-pictures";
import type { StoreCategory, StoreStyle } from "@/features/stores/types";

// A real store page in this look, with example products.
export function StylePreview({ style, category }: { style: StoreStyle; category: StoreCategory }) {
  const locale = useLocale() === "ar" ? "ar" : "en";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={lookPicture(category, style, locale)}
      alt=""
      width={390}
      height={800}
      loading="lazy"
      decoding="async"
      className="h-auto w-full rounded-xl bg-white/[0.04]"
    />
  );
}
