// The store name across the whole width, like a newspaper's.
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { fitText } from "../../fit";
import { pageHref } from "../../links";
import type { HeaderProps } from "../../styles/kit";
import { HeaderCart } from "../cart-link";

export async function MastheadHeader({ store, base }: HeaderProps) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.info" });

  return (
    <header className="s-wrap hd-masthead">
      <div className="hd-masthead-top">
        <p>{t("cod")}</p>
        <HeaderCart slug={store.slug} base={base} className="flex min-h-11 min-w-11 items-center justify-end gap-2" />
      </div>
      <div className="hd-masthead-box">
        <Link href={pageHref(store.slug, base)} className="hd-masthead-name s-fit" style={fitText(store.name)}>
          {store.name}
        </Link>
      </div>
    </header>
  );
}
