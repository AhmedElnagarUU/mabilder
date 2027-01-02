// The top of every store page: true delivery facts or the seller's own line, then the menu, the name and the cart.
import { useTranslations } from "next-intl";
import Link from "next/link";
import type { PublicStore } from "../../stores/types";
import { deliveryText } from "../delivery-text";
import { pageHref, whatsappUrl } from "../links";
import { categoryLinks, pageLinks, productsPath, type CategoryLink } from "../page-links";
import { HeaderCart } from "./cart-link";
import { HeaderName } from "./header-name";
import { Photo } from "./photo";
import { ShopList } from "./shop-list";
import { StoreMenu } from "./store-menu";

// What fits beside the name on a small computer. The rest is at the foot of the page.
const MAX_PAGES = 3;

type Props = { store: PublicStore; base?: string };

function CategoryItems({ categories }: { categories: CategoryLink[] }) {
  return categories.map(({ href, label, photoUrl }) => (
    <li key={href}>
      <Link href={href}>
        <Photo src={photoUrl} alt="" width={96} height={96} sizes="3rem" className="hd-thumb" />
        {label}
      </Link>
    </li>
  ));
}

export function StoreHeader({ store, base }: Props) {
  const t = useTranslations("storefront");
  const info = useTranslations("storefront.info");
  const { top, menu } = store.ending;
  const home = pageHref(store.slug, base);
  const all = pageHref(store.slug, base, productsPath);
  const categories = categoryLinks(store, base);
  const pages = pageLinks(store, "inMenu", base);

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
            name={store.name}
            contact={menu.hidden ? undefined : { href: whatsappUrl(store.whatsapp), label: menu.text || t("nav.whatsapp") }}
            labels={{ open: t("nav.menu"), close: t("nav.close") }}
          >
            <ul>
              <li>
                <Link href={home}>{t("nav.home")}</Link>
              </li>
              <li>
                <Link href={all}>{t("nav.all")}</Link>
              </li>
              <CategoryItems categories={categories} />
            </ul>
            {pages.length > 0 ? (
              <>
                <p className="s-menu-label">{t("nav.help")}</p>
                <ul>
                  {pages.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </StoreMenu>
          <nav aria-label={t("nav.menu")} className="hd-links">
            <Link href={home}>{t("nav.home")}</Link>
            {categories.length > 0 ? (
              <ShopList label={t("nav.shop")}>
                <li>
                  <Link href={all} className="hd-all">
                    {t("nav.all")}
                  </Link>
                </li>
                <CategoryItems categories={categories} />
              </ShopList>
            ) : (
              <Link href={all}>{t("nav.shop")}</Link>
            )}
            {pages.slice(0, MAX_PAGES).map(({ href, label }, index) => (
              <Link key={href} href={href} className={index === 2 ? "hd-third" : undefined}>
                <span className="truncate">{label}</span>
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
