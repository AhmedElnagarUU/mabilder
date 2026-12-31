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

// A preview has no cart: the icon stays in its place and leads nowhere.
export function HeaderCart({ slug, base, className = "" }: { slug: string; base?: string; className?: string }) {
  return base ? (
    <span aria-hidden className={className}>
      <BagIcon className="h-6 w-6 opacity-50" />
    </span>
  ) : (
    <CartLink slug={slug} className={className} />
  );
}
