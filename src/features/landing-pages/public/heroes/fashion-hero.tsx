// A lookbook: photos from edge to edge, and the sizes before anything else.
import { SizeChoice } from "../order/size-choice";
import { OrderFacts, OrderLink } from "../parts/order-link";
import { PagePhoto } from "../parts/page-photo";
import { PriceTag } from "../parts/price-tag";
import type { HeroProps } from "./hero";
import { HeroWords } from "./hero-words";

export function FashionHero({ page, hero }: HeroProps) {
  const [first, second] = page.product.photos;

  return (
    <section className="lp-hero fa-hero" data-part="hero">
      <div className="fa-photos" data-two={second ? true : undefined}>
        <PagePhoto src={first} alt={page.product.name} sizes="(min-width: 768px) 60vw, 130vw" eager />
        {second ? <PagePhoto src={second} alt="" sizes="(min-width: 768px) 50vw, 1px" /> : null}
        <HeroWords page={page} hero={hero} />
      </div>
      <div className="fa-buy">
        <div>
          <p className="lp-product-name">{page.product.name}</p>
          <PriceTag page={page} />
        </div>
        {page.product.soldOut || page.product.sizes.length === 0 ? null : <SizeChoice sizes={page.product.sizes} name="first-size" />}
        <OrderLink page={page} />
        <OrderFacts page={page} />
      </div>
    </section>
  );
}
