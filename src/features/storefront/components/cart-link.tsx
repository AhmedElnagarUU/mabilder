"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { countItems } from "../cart";
import { useCart } from "../cart-store";
import { storeHref } from "../links";
import { BagIcon } from "./icons";

export function CartLink({ slug, className = "" }: { slug: string; className?: string }) {
  const t = useTranslations("storefront.nav");
  const count = countItems(useCart(slug) ?? []);

  return (
    <Link href={storeHref(slug, "/cart")} aria-label={t("cartCount", { count })} className={className}>
      <BagIcon />
      <span aria-hidden className="s-count">
        {count}
      </span>
    </Link>
  );
}
