"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import type { PlacedOrder } from "../../orders/types";
import { formatMoney } from "../../stores/money";
import type { StoreLocale } from "../../stores/types";
import { storeHref, whatsappUrl } from "../links";
import { WhatsappIcon } from "@/shared/ui/whatsapp-icon";

export function ThankYou({
  order,
  slug,
  whatsapp,
  locale,
}: {
  order: PlacedOrder;
  slug: string;
  whatsapp: string;
  locale: StoreLocale;
}) {
  const t = useTranslations("storefront.thanks");
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => title.current?.focus(), []);

  return (
    <div className="s-empty" data-clarity-mask="true">
      <h1 ref={title} tabIndex={-1} className="s-page-title">
        {t("title")}
      </h1>
      <p>{t("number", { number: String(order.number) })}</p>
      <p className="s-price text-2xl">{formatMoney(order.total, order.currency, locale)}</p>
      <p className="text-muted">{t("text")}</p>
      <a
        href={whatsappUrl(whatsapp, t("message", { number: String(order.number) }))}
        target="_blank"
        rel="noopener noreferrer"
        className="s-button gap-2"
      >
        <WhatsappIcon className="h-5 w-5" />
        {t("whatsapp")}
      </a>
      <Link href={storeHref(slug)} className="inline-flex min-h-11 items-center underline underline-offset-4">
        {t("continue")}
      </Link>
    </div>
  );
}
