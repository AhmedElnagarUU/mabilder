import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { PublicProduct } from "../../products/types";
import type { PublicStore } from "../../stores/types";
import { categoriesOf } from "../categories";
import { pageHref, whatsappUrl } from "../links";
import { deliveryText } from "./info-strip";

const MAX_LINKS = 6;

type Props = { store: PublicStore; products: PublicProduct[]; base?: string };

export async function Footer({ store, products, base }: Props) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const home = pageHref(store.slug, base);
  const categories = categoriesOf(products).slice(0, MAX_LINKS);

  return (
    <footer className="s-footer">
      <div className="s-wrap s-footer-grid">
        <div className="s-footer-about">
          <p className="s-footer-name">{store.name}</p>
          <p>{store.tagline || t(`fallback.${store.category}.tagline`)}</p>
        </div>
        <nav aria-label={t("footer.shop")}>
          <h2>{t("footer.shop")}</h2>
          <ul>
            <li>
              <Link href={`${home}#products`}>{t("nav.all")}</Link>
            </li>
            {categories.map((category, index) => (
              <li key={category}>
                <Link href={`${home}#cat-${index}`}>{category}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>{t("footer.help")}</h2>
          <ul>
            <li>
              <a href={whatsappUrl(store.whatsapp)} target="_blank" rel="noopener noreferrer">
                {t("footer.whatsapp")}
              </a>
            </li>
            <li>{await deliveryText(store)}</li>
            <li>{t("info.cod")}</li>
          </ul>
        </div>
      </div>
      <p className="s-wrap s-footer-end">{t("footer.madeWith")}</p>
    </footer>
  );
}
