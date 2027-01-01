"use client";

import { useTranslations } from "next-intl";
import { normalizePhone } from "@/shared/phone";
import { nextStatuses, type Order, type OrderStatus } from "@/features/orders/types";
import { formatMoney } from "@/features/stores/money";
import type { StoreLocale } from "@/features/stores/types";
import { Badge } from "@/shared/ui/badge";
import { Icon } from "@/shared/ui/icon";
import { LocalTime } from "./local-time";
import { panel, primaryButton, quietButton, secondaryButton } from "./styles";

const tones: Record<OrderStatus, "neutral" | "info" | "success" | "danger"> = {
  new: "info",
  confirmed: "neutral",
  shipped: "neutral",
  delivered: "success",
  cancelled: "danger",
};

function whatsappUrl(phone: string): string {
  return `https://wa.me/${(normalizePhone(phone) ?? phone).replace(/\D/g, "")}`;
}

export function OrderCard({
  order,
  locale,
  busy,
  onMove,
}: {
  order: Order;
  locale: StoreLocale;
  busy: boolean;
  onMove: (status: OrderStatus) => void;
}) {
  const t = useTranslations("shop.orders");
  const places = useTranslations("storefront.governorates");
  const moves = nextStatuses[order.status];
  const forward = moves.find((status) => status !== "cancelled");
  const money = (amount: number) => formatMoney(amount, order.currency, locale);

  return (
    <article className={`${panel} space-y-3`}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-medium break-words text-ink">
            #{order.number} · <bdi>{order.customer.name}</bdi>
          </h2>
          <p className="text-[15px] text-muted">
            <LocalTime value={order.createdAt} />
          </p>
          {order.pageName ? (
            <Badge tone="neutral" className="mt-1 max-w-full text-[13px]! tracking-normal! normal-case!">
              <span className="truncate">{t("fromPage", { name: order.pageName })}</span>
            </Badge>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-lg font-medium text-ink">{money(order.total)}</span>
          <Badge tone={tones[order.status]} className="text-[13px]!">
            {t(`status.${order.status}`)}
          </Badge>
        </div>
      </header>

      <ul className="space-y-2">
        {order.items.map((item, index) => (
          <li key={index} className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.photo} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0">
              <p dir="auto" className="truncate text-[15px] text-ink">
                {item.name}
              </p>
              <p className="text-[15px] text-muted">
                {item.size ? `${t("size", { size: item.size })} · ` : ""}
                {t("quantity", { count: item.quantity })} · {money(item.unitPrice)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <details>
        <summary className="flex min-h-11 cursor-pointer items-center text-[15px] text-accent">{t("address")}</summary>
        <div className="space-y-1 text-[15px] text-soft">
          <p dir="auto">
            {order.customer.governorate ? `${places(order.customer.governorate)} — ` : ""}
            {order.customer.city} — {order.customer.address}
          </p>
          {order.customer.note ? <p dir="auto">{t("note", { note: order.customer.note })}</p> : null}
          <p>
            <bdi dir="ltr">{order.customer.phone}</bdi>
          </p>
          <p>{t("delivery", { amount: money(order.deliveryFee) })}</p>
        </div>
      </details>

      <div className="grid grid-cols-2 gap-2">
        <a href={`tel:${order.customer.phone}`} className={secondaryButton}>
          <Icon name="phone" className="h-5 w-5" />
          {t("call")}
        </a>
        <a href={whatsappUrl(order.customer.phone)} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
          <Icon name="whatsapp" className="h-5 w-5" />
          {t("whatsapp")}
        </a>
      </div>

      {forward ? (
        <button type="button" disabled={busy} onClick={() => onMove(forward)} className={`${primaryButton} w-full`}>
          {t(`move.${forward}`)}
        </button>
      ) : null}
      {moves.includes("cancelled") ? (
        <button type="button" disabled={busy} onClick={() => onMove("cancelled")} className={`${quietButton} w-full`}>
          {t("move.cancelled")}
        </button>
      ) : null}
    </article>
  );
}
