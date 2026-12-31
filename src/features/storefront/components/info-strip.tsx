import { getTranslations } from "next-intl/server";
import { formatMoney } from "../../stores/money";
import type { PublicStore } from "../../stores/types";
import { whatsappUrl } from "../links";

export async function deliveryText(store: PublicStore): Promise<string> {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.info" });

  return store.deliveryFee === 0
    ? t("freeDelivery")
    : t("deliveryFee", { fee: formatMoney(store.deliveryFee, store.currency, store.locale) });
}

export async function InfoStrip({ store }: { store: PublicStore }) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.info" });
  const fee = await deliveryText(store);

  return (
    <section aria-label={t("label")} className="s-info">
      <ul className="s-wrap grid gap-px md:grid-cols-3">
        <li className="s-info-item">
          <h2>{t("delivery")}</h2>
          <p>{fee}</p>
        </li>
        <li className="s-info-item">
          <h2>{t("cod")}</h2>
          <p>{t("codText")}</p>
        </li>
        <li className="s-info-item">
          <h2>{t("questions")}</h2>
          <a
            href={whatsappUrl(store.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {t("questionsAction")}
          </a>
        </li>
      </ul>
    </section>
  );
}
