"use client";

import { useTranslations } from "next-intl";
import type { PixelName } from "@/features/stores/marketing";

// The store's words for the same boxes.
const known = ["photos", "price", "oldPrice", "stock", "sizes", "description", "whatsapp", "deliveryFee", "slug"] as const;

// What to write under a box the server or the form refused.
export function useFieldErrors(wrong: string[]): (field: string) => string | undefined {
  const t = useTranslations("shop.pages.fieldErrors");
  const shop = useTranslations("shop");

  return (field) => {
    if (!wrong.includes(field)) {
      return undefined;
    }

    const [first, second] = field.split(".");

    if (first === "pixels") {
      return shop(`marketing.errors.${second as PixelName}`);
    }

    if (first === "sections") {
      return t(second === "reviews" ? "reviews" : "section");
    }

    const name = known.find((candidate) => candidate === (second ?? first));
    return name ? shop(`fieldErrors.${name}`) : t("name");
  };
}
