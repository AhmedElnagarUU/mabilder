// The top of every store page: true delivery facts or the seller's own line, then the menu, the name and the cart.
import { useTranslations } from "next-intl";
import Link from "next/link";
import type { PublicProduct } from "../../products/types";
import type { PublicStore } from "../../stores/types";
import { categoriesOf } from "../categories";
import { deliveryText } from "../delivery-text";
import { pageHref, whatsappUrl } from "../links";
import { HeaderCart } from "./cart-link";
import { HeaderName } from "./header-name";
import { StoreMenu, type MenuLink } from "./store-menu";

const MAX_LINKS = 5;

type Props = { store: PublicStore; products: PublicProduct[]; base?: string };

export function StoreHeader({ store, products, base }: Props) {
  const t = useTranslations("storefront");
  const info = useTranslations("storefront.info");
  const { top, menu } = store.ending;
  const home = pageHref(store.slug, base);
  const links: MenuLink[] = [
    { href: `${home}#products`, label: t("nav.all") },
    ...categoriesOf(products).map((label, index) => ({ href: `${home}#cat-${index}`, label })),
  ];

  return (
    <div className="hd">
      {top.hidden ? null : (
        <p className="hd-news">
          {top.text ? (
            <span>{top.text}</span>
          ) : (
            <>
              <span>{deliveryText(store, info)}</span>
              <span>{t("info.cod")}</span>
            </>
          )}
        </p>
      )}
      <header className="hd-row">
        <div className="hd-start">
          <StoreMenu
            links={links}
            name={store.name}
            contact={menu.hidden ? undefined : { href: whatsappUrl(store.whatsapp), label: menu.text || t("nav.whatsapp") }}
            labels={{ open: t("nav.menu"), close: t("nav.close") }}
          />
          <nav aria-label={t("nav.menu")} className="hd-links">
            {links.slice(0, MAX_LINKS).map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <HeaderName store={store} href={home} />
        <HeaderCart slug={store.slug} base={base} className="hd-cart" />
      </header>
    </div>
  );
}
