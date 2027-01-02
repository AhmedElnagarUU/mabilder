// A page with words: About us, Contact us, Delivery and returns, Questions, or one the seller added.
import { useTranslations } from "next-intl";
import type { StorePage } from "../../../store-pages/types";
import type { PublicStore } from "../../../stores/types";
import { buttonHref } from "../../page-links";
import { Crumbs } from "../crumbs";
import { ContactFacts, DeliveryPrices, Questions, WordTable } from "../page-parts";
import { Photo } from "../photo";

type Props = { store: PublicStore; page: StorePage; base?: string };

function PageButton({ store, page, base }: Props) {
  const href = buttonHref(store, page.button.opens, base);
  const outside = page.button.opens === "whatsapp";

  return href && page.button.label ? (
    <a href={href} {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="s-button s-page-button">
      {page.button.label}
    </a>
  ) : null;
}

export function PageView({ store, page, base }: Props) {
  const t = useTranslations("storefront.pages");

  return (
    <div className="s-wrap">
      <Crumbs store={store} base={base} current={page.title} />
      <article className="s-page">
        {page.photoUrl ? <Photo src={page.photoUrl} alt="" eager width={1600} height={1000} className="s-page-photo" /> : null}
        <h1 className="s-page-title">{page.title}</h1>
        {page.text ? <p className="s-page-text">{page.text}</p> : null}
        {page.slug === "contact" ? <ContactFacts store={store} /> : null}
        {page.slug === "delivery" ? <DeliveryPrices store={store} /> : null}
        {page.slug === "delivery" && page.returns ? (
          <>
            <h2 className="s-page-heading">{t("returns")}</h2>
            <p className="s-page-text">{page.returns}</p>
          </>
        ) : null}
        <WordTable rows={page.table} />
        <Questions items={page.questions} />
        <PageButton store={store} page={page} base={base} />
      </article>
    </div>
  );
}
