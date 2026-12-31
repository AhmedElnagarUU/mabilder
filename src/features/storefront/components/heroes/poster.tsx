// Huge type filling the width of a flat colour, with the shop's facts in the corners.
import { getTranslations } from "next-intl/server";
import { fitText } from "../../fit";
import { Arrow } from "../arrow";
import { Photo } from "../photo";
import type { HeroProps } from "./types";

export async function PosterHero({ store, products, headline, tagline, action, note, delivery }: HeroProps) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.hero" });

  return (
    <section className="h-poster s-textured">
      <div className="s-wrap h-poster-inner">
        <div className="h-poster-facts">
          <p>{delivery}</p>
          <p>{note}</p>
        </div>
        <h1 className="h-poster-title s-fit" style={fitText(headline)}>
          {headline}
        </h1>
        {store.coverUrl ? <Photo src={store.coverUrl} alt="" eager width={1600} height={700} className="h-poster-photo" /> : null}
        <div className="h-poster-foot">
          <div>
            {products.length > 0 ? <p className="h-poster-count">{t("count", { count: products.length })}</p> : null}
            <p className="h-poster-tagline">{tagline}</p>
          </div>
          <a href="#products" className="h-poster-action">
            <span>{action}</span>
            <Arrow down />
          </a>
        </div>
      </div>
    </section>
  );
}
