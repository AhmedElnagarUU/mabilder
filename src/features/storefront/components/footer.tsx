import { useTranslations } from "next-intl";
import Link from "next/link";
import type { CSSProperties } from "react";
import { socialNames, socialUrl } from "../../stores/ending";
import type { PublicStore } from "../../stores/types";
import { deliveryText } from "../delivery-text";
import { pageHref, whatsappUrl } from "../links";
import { categoryLinks, pageLinks, productsPath } from "../page-links";

const MAX_LINKS = 6;
const socialLabels = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" };

type Props = { store: PublicStore; base?: string };

export function Footer({ store, base }: Props) {
  const t = useTranslations("storefront");
  const info = useTranslations("storefront.info");
  const pages = pageLinks(store, "inFooter", base);
  const { footer } = store.ending;
  const socials = socialNames.flatMap((name) => {
    const href = socialUrl(name, footer[name]);
    return href ? [{ href, label: socialLabels[name] }] : [];
  });
  const hasContact = Boolean(footer.address || footer.hours || socials.length > 0);
  const hasHelp = footer.help || pages.length > 0;
  const columns = [footer.groups, hasHelp, hasContact].filter(Boolean).length;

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
                  <Link href={pageHref(store.slug, base, productsPath)}>{t("nav.all")}</Link>
                </li>
                {categoryLinks(store, base).slice(0, MAX_LINKS).map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          {hasHelp ? (
            <div>
              <h2>{t("footer.help")}</h2>
              <ul>
                {!footer.help || footer.whatsapp.hidden ? null : (
                  <li>
                    <a href={whatsappUrl(store.whatsapp)} target="_blank" rel="noopener noreferrer">
                      {footer.whatsapp.text || t("footer.whatsapp")}
                    </a>
                  </li>
                )}
                {footer.help ? (
                  <>
                    <li>{deliveryText(store, info)}</li>
                    <li>{t("info.cod")}</li>
                  </>
                ) : null}
                {pages.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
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
