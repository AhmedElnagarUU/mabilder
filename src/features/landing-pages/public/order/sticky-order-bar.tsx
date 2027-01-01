"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { PublicPage } from "../../types";
import { ORDER_ID, OrderLink } from "../parts/order-link";
import { PriceTag } from "../parts/price-tag";
import { AskLink, canAsk } from "./ask-link";

// On phones only. Hidden while the order form or the first order button can be seen.
export function StickyOrderBar({ page }: { page: PublicPage }) {
  const t = useTranslations("offer");
  const bar = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const frame = bar.current?.parentElement;
    const targets = [frame?.querySelector(`#${ORDER_ID}`), frame?.querySelector(".lp-hero [data-order-link]")].filter((target) => target != null);
    const seen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? seen.add(entry.target) : seen.delete(entry.target)));
      setHidden(seen.size > 0);
    });

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={bar} className="lp-bar" data-hidden={hidden || undefined} role="region" aria-label={t("orderNow")}>
      <PriceTag page={page} />
      {canAsk(page) ? <AskLink page={page} short /> : null}
      <OrderLink page={page} />
    </div>
  );
}
