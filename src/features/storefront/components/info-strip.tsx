// How ordering works. The seller may change the words or leave a line out; the delivery price is always the real one.
import { getTranslations } from "next-intl/server";
import type { PublicStore } from "../../stores/types";
import { deliveryText } from "../delivery-text";
import { whatsappUrl } from "../links";
import { CashIcon, ChatIcon, TruckIcon } from "./icons";

export async function InfoStrip({ store }: { store: PublicStore }) {
  const { hidden, delivery, payment, questions } = store.ending.notes;

  if (hidden || (delivery.hidden && payment.hidden && questions.hidden)) {
    return null;
  }

  const t = await getTranslations({ locale: store.locale, namespace: "storefront.info" });

  return (
    <section aria-label={t("label")} className="s-info">
      <ul className="s-wrap s-info-list">
        {delivery.hidden ? null : (
          <li>
            <TruckIcon />
            <h2>{delivery.title || t("delivery")}</h2>
            <p>
              {await deliveryText(store)}
              {delivery.text ? <span className="block">{delivery.text}</span> : null}
            </p>
          </li>
        )}
        {payment.hidden ? null : (
          <li>
            <CashIcon />
            <h2>{payment.title || t("cod")}</h2>
            <p>{payment.text || t("codText")}</p>
          </li>
        )}
        {questions.hidden ? null : (
          <li>
            <ChatIcon />
            <h2>{questions.title || t("questions")}</h2>
            <a href={whatsappUrl(store.whatsapp)} target="_blank" rel="noopener noreferrer">
              {questions.text || t("questionsAction")}
            </a>
          </li>
        )}
      </ul>
    </section>
  );
}
