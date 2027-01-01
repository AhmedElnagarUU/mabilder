"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import type { PlacedOrder } from "../../../orders/types";
import { WhatsappIcon } from "../../../storefront/components/icons";
import { whatsappUrl } from "../../../storefront/links";
import { formatMoney } from "../../../stores/money";
import type { PublicPage } from "../../types";
import { canAsk } from "./ask-link";

export function PageThankYou({ order, page }: { order: PlacedOrder; page: PublicPage }) {
  const t = useTranslations("offer.thanks");
  const title = useRef<HTMLHeadingElement>(null);
  const number = String(order.number);

  useEffect(() => title.current?.focus(), []);

  return (
    <div className="lp-state" data-clarity-mask="true">
      <h3 ref={title} tabIndex={-1}>
        {t("title")}
      </h3>
      <p className="lp-order-number">{t("number", { number })}</p>
      <p>{t("text", { total: formatMoney(order.total, order.currency, page.locale) })}</p>
      {canAsk(page) ? (
        <a href={whatsappUrl(page.whatsapp, t("message", { number }))} target="_blank" rel="noopener noreferrer" className="lp-ask">
          <WhatsappIcon className="lp-whatsapp" />
          {t("whatsapp")}
        </a>
      ) : null}
    </div>
  );
}
