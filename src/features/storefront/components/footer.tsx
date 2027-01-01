import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { PublicProduct } from "../../products/types";
import { socialNames, socialUrl } from "../../stores/ending";
import type { PublicStore } from "../../stores/types";
import { categoriesOf } from "../categories";
import { deliveryText } from "../delivery-text";
import { pageHref, whatsappUrl } from "../links";

const MAX_LINKS = 6;
const socialLabels = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" };

type Props = { store: PublicStore; products: PublicProduct[]; base?: string };

export async function Footer({ store, products, base }: Props) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const home = pageHref(store.slug, base);
  const categories = categoriesOf(products).slice(0, MAX_LINKS);
  const { footer } = store.ending;
  const socials = socialNames.flatMap((name) => {
    const href = socialUrl(name, footer[name]);
    return href ? [{ href, label: socialLabels[name] }] : [];
  });
  const hasContact = Boolean(footer.address || footer.hours || socials.length > 0);
  const columns = [footer.groups, footer.help, hasContact].filter(Boolean).length;

  return (
    <div data-part="footer" style={{ display: "contents" }}>
      <footer className="s-footer" data-tone={footer.tone}>
        <div className="s-wrap s-footer-grid" style={{ "--columns": Math.max(1, columns) } as CSSProperties}>
          <div className="s-footer-about">
            <p className="s-footer-name">{store.name}</p>
            <p>{footer.about || store.tagline || t(`fallback.${store.category}.tagline`)}</p>
          </div>
          {footer.groups ? (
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
          ) : null}
          {footer.help ? (
            <div>
              <h2>{t("footer.help")}</h2>
              <ul>
                {footer.whatsapp.hidden ? null : (
                  <li>
                    <a href={whatsappUrl(store.whatsapp)} target="_blank" rel="noopener noreferrer">
                      {footer.whatsapp.text || t("footer.whatsapp")}
                    </a>
                  </li>
                )}
                <li>{await deliveryText(store)}</li>
                <li>{t("info.cod")}</li>
              </ul>
            </div>
          ) : null}
          {hasContact ? (
            <div>
              <h2>{t("footer.find")}</h2>
              <ul>
                {footer.address ? <li>{footer.address}</li> : null}
                {footer.hours ? <li>{footer.hours}</li> : null}
                {socials.map(({ href, label }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </footer>
    </div>
  );
}
