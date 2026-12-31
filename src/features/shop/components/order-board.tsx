"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import type { Order, OrderStatus } from "@/features/orders/types";
import type { StoreLocale } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { sendRequest, type ErrorCode } from "../request";
import { countByStatus, filterOrders, orderFilters, type OrderFilter } from "../status-counts";
import { ErrorMessage } from "./error-message";
import { OrderCard } from "./order-card";
import { chipClass, panel } from "./styles";

export function OrderBoard({ orders, locale }: { orders: Order[]; locale: StoreLocale }) {
  const t = useTranslations("shop.orders");
  const common = useTranslations("shop.common");
  const router = useRouter();
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState<ErrorCode | null>(null);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const counts = countByStatus(orders);
  const shown = filterOrders(orders, filter);
  const busy = sending || refreshing;

  async function move(order: Order, status: OrderStatus): Promise<void> {
    setSending(true);
    setError(null);
    const result = await sendRequest(`/api/orders/${order.id}`, "PATCH", { status });
    setSending(false);
    setCancelling(null);

    if (!result.ok) {
      setError(result.code);
    }

    // invalid_status means this list is out of date, so it is reloaded too.
    if (result.ok || result.code === "invalid_status") {
      startRefresh(() => router.refresh());
    }
  }

  function handleMove(order: Order, status: OrderStatus): void {
    if (status === "cancelled") {
      setCancelling(order);
    } else {
      void move(order, status);
    }
  }

  return (
    <div className="space-y-3">
      <div role="group" aria-label={t("filterLabel")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {orderFilters.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`${chipClass(filter === key)} shrink-0`}
          >
            {t(`status.${key}`)}
            <span className="text-muted">{counts[key]}</span>
          </button>
        ))}
      </div>

      <ErrorMessage code={error} />

      {shown.length === 0 ? (
        <p className={`${panel} py-10 text-center text-base text-muted`}>
          {orders.length === 0 ? t("empty") : t("emptyFilter")}
        </p>
      ) : (
        <ul className="space-y-3">
          {shown.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} locale={locale} busy={busy} onMove={(status) => handleMove(order, status)} />
            </li>
          ))}
        </ul>
      )}

      {cancelling ? (
        <ConfirmDialog
          danger
          busy={busy}
          title={t("cancelTitle", { number: cancelling.number })}
          description={t("cancelBody")}
          confirmLabel={t("move.cancelled")}
          cancelLabel={common("back")}
          onCancel={() => setCancelling(null)}
          onConfirm={() => void move(cancelling, "cancelled")}
        />
      ) : null}
    </div>
  );
}
