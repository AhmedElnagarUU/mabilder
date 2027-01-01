"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { normalizePhone } from "../../../shared/phone";
import type { PlacedOrder, PlaceOrderInput } from "../../orders/types";
import { formatMoney } from "../../stores/money";
import type { PublicStore } from "../../stores/types";
import { cartTotals, dropMissing, type CartLine, type CartProduct } from "../cart";
import { pruneCart, useCart, useDroppedNotice, writeCart } from "../cart-store";
import { storeHref } from "../links";
import { track } from "../pixels/track";
import { CartLines } from "./cart-lines";
import { Field, Honeypot } from "./checkout-fields";
import { DeliveryLine, PlaceField, useDelivery } from "./delivery";
import { checkoutFields, sendOrder, type CheckoutField, type OrderResult } from "./order-request";
import { ThankYou } from "./thank-you";

type Problem = Exclude<OrderResult, { code: "placed" }>;

function readText(data: FormData, name: string): string {
  return String(data.get(name) ?? "").trim();
}

function productIds(lines: CartLine[]): string[] {
  return [...new Set(lines.map((line) => line.productId))];
}

export function Checkout({ store, products }: { store: PublicStore; products: CartProduct[] }) {
  const t = useTranslations("storefront");
  const router = useRouter();
  const stored = useCart(store.slug);
  const dropped = useDroppedNotice(store.slug);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sending, setSending] = useState(false);
  const { places, place, choose, feeOf } = useDelivery(store);
  // Reused when the same cart is sent again, so a lost answer never creates a second order.
  const attempt = useRef<{ cart: string; requestId: string } | null>(null);

  useEffect(() => {
    if (stored) {
      pruneCart(store.slug, products);
    }
  }, [stored, products, store.slug]);

  const checkoutTracked = useRef(false);

  useEffect(() => {
    const lines = dropMissing(stored ?? [], products);

    if (lines.length > 0 && !checkoutTracked.current) {
      checkoutTracked.current = true;
      const { total } = cartTotals(lines, products, feeOf);
      track({ name: "start_checkout", amount: total, ids: productIds(lines) });
    }
  }, [stored, products, feeOf]);

  if (placed) {
    return <ThankYou order={placed} slug={store.slug} whatsapp={store.whatsapp} locale={store.locale} />;
  }

  if (!stored) {
    return <p className="s-empty text-muted">{t("cart.loading")}</p>;
  }

  const lines = dropMissing(stored, products);
  const totals = cartTotals(lines, products, feeOf);
  const hasSoldOut = lines.some((line) => products.find((item) => item.id === line.productId)?.soldOut);
  const invalid: CheckoutField[] = problem?.code === "invalid_request" ? problem.fields : [];
  const money = (amount: number) => formatMoney(amount, store.currency, store.locale);
  const droppedNotice = dropped ? (
    <p role="status" className="s-notice">
      {t("cart.dropped")}
    </p>
  ) : null;

  if (lines.length === 0) {
    return (
      <div className="s-empty">
        {droppedNotice}
        <h1 className="s-page-title">{t("cart.emptyTitle")}</h1>
        <p className="text-muted">{t("cart.emptyText")}</p>
        <Link href={storeHref(store.slug)} className="s-button">
          {t("cart.browse")}
        </Link>
      </div>
    );
  }

  function requestIdFor(cartLines: CartLine[]): string {
    const cart = JSON.stringify(cartLines);

    if (attempt.current?.cart !== cart) {
      attempt.current = { cart, requestId: crypto.randomUUID() };
    }

    return attempt.current.requestId;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const customer = {
      ...Object.fromEntries(checkoutFields.map((field) => [field, readText(data, field)])),
      governorate: place,
    } as PlaceOrderInput["customer"];
    const fields: CheckoutField[] = [...(normalizePhone(customer.phone) ? [] : ["phone" as const]), ...(places && !place ? ["governorate" as const] : [])];

    if (fields.length > 0) {
      setProblem({ code: "invalid_request", fields });
      return;
    }

    setSending(true);
    setProblem(null);
    const result = await sendOrder(store.slug, {
      requestId: requestIdFor(lines),
      customer,
      items: lines,
      expectedTotal: totals.total,
      website: readText(data, "website"),
    });
    setSending(false);

    if (result.code === "placed") {
      attempt.current = null;
      setPlaced(result.order);
      track({ name: "purchase", amount: result.order.total, ids: productIds(lines), orderNumber: result.order.number });
      writeCart(store.slug, []);
      window.scrollTo({ top: 0 });
      return;
    }

    setProblem(result);

    if (result.code === "price_changed" || result.code === "out_of_stock") {
      router.refresh();
    }
  }

  return (
    <>
      <h1 className="s-page-title">{t("cart.title")}</h1>
      {droppedNotice}
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
        <CartLines
          slug={store.slug}
          lines={lines}
          products={products}
          currency={store.currency}
          locale={store.locale}
          unavailableIds={problem?.code === "out_of_stock" ? problem.productIds : []}
        />
        <form onSubmit={submit} data-clarity-mask="true" className="s-panel flex flex-col gap-4">
          <h2 className="font-display text-2xl">{t("checkout.title")}</h2>
          {checkoutFields.map((field) =>
            field !== "governorate" ? (
              <Field key={field} name={field} invalid={invalid.includes(field)} />
            ) : places ? (
              <PlaceField key={field} terms={store} places={places} place={place} fee={totals.delivery} invalid={invalid.includes(field)} onChoose={choose} />
            ) : null,
          )}
          <Honeypot />

          <dl className="s-summary">
            <div>
              <dt>{t("cart.subtotal")}</dt>
              <dd>{money(totals.subtotal)}</dd>
            </div>
            <DeliveryLine terms={store} fee={totals.delivery} />
            <div className="s-summary-total">
              <dt>{t("cart.total")}</dt>
              <dd>{money(totals.total)}</dd>
            </div>
          </dl>
          <p className="s-cod">
            <strong>{t("checkout.cod")}</strong>
            <span>{t("checkout.codText")}</span>
          </p>

          <div aria-live="assertive">
            {problem ? <p className="s-notice s-error">{t(`checkout.errors.${problem.code}`)}</p> : null}
            {hasSoldOut ? <p className="s-notice s-error">{t("cart.removeSoldOut")}</p> : null}
          </div>
          <button type="submit" disabled={sending || hasSoldOut} className="s-button w-full">
            {sending ? t("checkout.sending") : t("checkout.submit")}
          </button>
        </form>
      </div>
    </>
  );
}
