import { useTranslations } from "next-intl";
import type { PublicPage } from "../../types";
import { ORDER_ID } from "../parts/order-link";
import { PagePhoto } from "../parts/page-photo";
import { PriceTag } from "../parts/price-tag";
import type { SectionOf } from "../sections";
import { AskLink, canAsk } from "./ask-link";
import { OrderForm } from "./order-form";

function SoldOut({ page }: { page: PublicPage }) {
  const t = useTranslations("offer.soldOut");

  return (
    <div className="lp-state">
      <h3>{t("title")}</h3>
      <p>{t("text")}</p>
      {canAsk(page) ? <AskLink page={page} /> : null}
    </div>
  );
}

export function OrderPart({ section, page, live }: { section: SectionOf<"order">; page: PublicPage; live: boolean }) {
  const t = useTranslations("offer");
  const { product } = page;

  return (
    <section id={ORDER_ID} className="lp-part lp-order" data-part="order" aria-labelledby="order-title">
      <div className="lp-in">
        <div className="lp-order-about">
          <h2 id="order-title" className="lp-title">
            {section.title || t("orderTitle")}
          </h2>
          {section.note ? <p className="lp-order-note">{section.note}</p> : null}
          <div className="lp-order-product">
            <PagePhoto src={product.photos[0]} alt="" sizes="6rem" />
            <div>
              <p className="lp-product-name">{product.name}</p>
              <PriceTag page={page} />
            </div>
          </div>
          {product.description ? (
            <details className="lp-description">
              <summary>{t("details")}</summary>
              <p>{product.description}</p>
            </details>
          ) : null}
        </div>
        {product.soldOut ? <SoldOut page={page} /> : <OrderForm page={page} live={live} />}
      </div>
    </section>
  );
}
