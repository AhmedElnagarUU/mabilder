"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { normalizePhone } from "../../../../shared/phone";
import type { PlacedOrder, PlaceOrderInput } from "../../../orders/types";
import type { Governorate } from "../../../stores/shipping";
import { Field, Honeypot } from "../../../storefront/components/checkout-fields";
import { DeliveryLine, PlaceField, useDelivery } from "../../../storefront/components/delivery";
import { checkoutFields, sendOrderTo, type CheckoutField, type OrderResult } from "../../../storefront/components/order-request";
import { QuantityStepper } from "../../../storefront/components/quantity-stepper";
import { track } from "../../../storefront/pixels/track";
import { formatMoney } from "../../../stores/money";
import type { PublicPage } from "../../types";
import { AskLink, canAsk } from "./ask-link";
import { useOrderChoice } from "./order-choice";
import { PageThankYou } from "./page-thank-you";
import { SizeChoice } from "./size-choice";

type Problem = Exclude<OrderResult, { code: "placed" }>;

function readCustomer(data: FormData, governorate: Governorate | null): PlaceOrderInput["customer"] {
  const typed = Object.fromEntries(checkoutFields.map((field) => [field, String(data.get(field) ?? "").trim()]));
  return { ...typed, governorate } as PlaceOrderInput["customer"];
}

// The same checks as the server's, so the customer hears about all of them at once and in the page's language.
function wrongFields(form: HTMLFormElement, customer: PlaceOrderInput["customer"]): CheckoutField[] {
  return checkoutFields.filter((field) => {
    if (field === "governorate") {
      return form.elements.namedItem(field) !== null && !customer.governorate;
    }

    const { minLength, required } = form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement;
    return field === "phone" ? !normalizePhone(customer.phone) : required && customer[field].length < minLength;
  });
}

function focusFirst(form: HTMLFormElement, name: string) {
  const field = form.elements.namedItem(name);
  const target = field instanceof RadioNodeList ? field[0] : field;
  (target as HTMLElement | null)?.focus();
}

export function OrderForm({ page, live }: { page: PublicPage; live: boolean }) {
  const t = useTranslations("offer");
  const words = useTranslations("storefront");
  const router = useRouter();
  const { size, quantity, setQuantity } = useOrderChoice();
  const { places, place, choose, feeOf } = useDelivery(page);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sizeMissing, setSizeMissing] = useState(false);
  const [sending, setSending] = useState(false);
  const started = useRef(false);
  // Reused when the same order is sent again, so a lost answer never creates a second order.
  const attempt = useRef<{ choice: string; requestId: string } | null>(null);

  const { sizes, price } = page.product;
  const subtotal = price * quantity;
  const fee = feeOf(subtotal);
  const total = subtotal + (fee ?? 0);
  const invalid = problem?.code === "invalid_request" ? problem.fields : [];
  const money = (amount: number) => formatMoney(amount, page.currency, page.locale);

  if (placed) {
    return <PageThankYou order={placed} page={page} />;
  }

  function trackStart() {
    if (live && !started.current) {
      started.current = true;
      track({ name: "start_checkout", amount: total, ids: [page.id] });
    }
  }

  function requestIdFor(choice: string): string {
    if (attempt.current?.choice !== choice) {
      attempt.current = { choice, requestId: crypto.randomUUID() };
    }

    return attempt.current.requestId;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!live || sending) {
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    const customer = readCustomer(data, place);
    const noSize = sizes.length > 0 && !size;
    const fields = wrongFields(form, customer);

    setSizeMissing(noSize);
    setProblem(fields.length > 0 ? { code: "invalid_request", fields } : null);

    if (noSize || fields.length > 0) {
      focusFirst(form, noSize ? "order-size" : fields[0]);
      return;
    }

    setSending(true);
    const result = await sendOrderTo(`/api/public/pages/${encodeURIComponent(page.slug)}/orders`, {
      requestId: requestIdFor(JSON.stringify([size, quantity, place, total])),
      customer,
      size,
      quantity,
      expectedTotal: total,
      website: String(data.get("website") ?? ""),
    });
    setSending(false);

    if (result.code === "placed") {
      track({ name: "purchase", amount: result.order.total, ids: [page.id], orderNumber: result.order.number });
      setPlaced(result.order);
      return;
    }

    setProblem(result);

    if (result.code === "price_changed" || result.code === "out_of_stock") {
      router.refresh();
    }
  }

  return (
    <form onSubmit={submit} onFocus={trackStart} noValidate data-clarity-mask="true" className="lp-form">
      <div className="lp-choice">
        {sizes.length > 0 ? <SizeChoice sizes={sizes} name="order-size" missing={sizeMissing && !size} /> : null}
        <div className="lp-quantity">
          <span className="s-label" aria-hidden>
            {words("product.quantity")}
          </span>
          <QuantityStepper value={quantity} onChange={setQuantity} />
        </div>
      </div>

      <div className="lp-fields">
        {checkoutFields.map((field) =>
          field !== "governorate" ? (
            <Field key={field} name={field} invalid={invalid.includes(field)} />
          ) : places ? (
            <PlaceField key={field} terms={page} places={places} place={place} fee={fee} invalid={invalid.includes(field)} onChoose={choose} />
          ) : null,
        )}
        <div className="lp-sr">
          <Honeypot />
        </div>
      </div>

      <dl className="lp-sum">
        <div>
          <dt>{words("cart.subtotal")}</dt>
          <dd>{money(subtotal)}</dd>
        </div>
        <DeliveryLine terms={page} fee={fee} />
        <div className="lp-total">
          <dt>{words("cart.total")}</dt>
          <dd>{money(total)}</dd>
        </div>
      </dl>

      <div aria-live="assertive">{problem ? <p className="lp-problem">{t(`errors.${problem.code}`)}</p> : null}</div>
      <button type="submit" disabled={!live} aria-disabled={sending || undefined} className="lp-button">
        {sending ? words("checkout.sending") : words("checkout.submit")}
      </button>
      <p className="lp-cod">{live ? words("checkout.codText") : t("preview.noOrders")}</p>
      {canAsk(page) ? <AskLink page={page} /> : null}
    </form>
  );
}
