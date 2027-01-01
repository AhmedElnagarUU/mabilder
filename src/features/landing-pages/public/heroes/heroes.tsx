// The first screen of each template. Each has its own order of things, so that the pages do not look like one another.
import { discountPercent } from "../../../storefront/links";
import { OrderFacts, OrderLink } from "../parts/order-link";
import { PagePhoto } from "../parts/page-photo";
import { PriceTag } from "../parts/price-tag";
import { findSection, isSectionHidden } from "../sections";
import type { HeroProps } from "./hero";
import { HeroWords } from "./hero-words";

const HALF = "(min-width: 768px) 50vw, 100vw";

// A flyer: the discount is the picture.
export function QuickOfferHero({ page, hero }: HeroProps) {
  const { product } = page;
  const percent = discountPercent(product.price, product.oldPrice);

  return (
    <section className="lp-hero qo-hero" data-part="hero">
      <HeroWords page={page} hero={hero} />
      <div className="qo-photo">
        <PagePhoto src={product.photos[0]} alt={product.name} sizes={HALF} eager />
        {percent > 0 ? (
          <span className="qo-percent" aria-hidden dir="ltr">
            −{percent}%
          </span>
        ) : null}
      </div>
      <div className="qo-buy">
        <PriceTag page={page} />
        <OrderLink page={page} />
        <OrderFacts page={page} />
      </div>
    </section>
  );
}

// A magazine page: the words are cut into the photo.
export function BeautyHero({ page, hero }: HeroProps) {
  return (
    <section className="lp-hero be-hero" data-part="hero">
      <div className="be-photo">
        <PagePhoto src={page.product.photos[0]} alt={page.product.name} sizes={HALF} eager />
      </div>
      <HeroWords page={page} hero={hero}>
        <div className="be-buy">
          <p className="lp-product-name">{page.product.name}</p>
          <PriceTag page={page} />
          <OrderLink page={page} />
          <OrderFacts page={page} />
        </div>
      </HeroWords>
    </section>
  );
}

const SPECS_ON_TOP = 3;

// A data sheet: the product, its three main numbers, then the words.
export function GadgetHero({ page, hero }: HeroProps) {
  const specs = findSection(page, "specs");
  const top = specs && !isSectionHidden(specs) ? specs.items.slice(0, SPECS_ON_TOP) : [];

  return (
    <section className="lp-hero ga-hero" data-part="hero">
      <div className="ga-photo">
        <PagePhoto src={page.product.photos[0]} alt={page.product.name} sizes={HALF} eager />
      </div>
      <HeroWords page={page} hero={hero}>
        <div className="ga-buy">
          <PriceTag page={page} />
          <OrderLink page={page} />
        </div>
        <OrderFacts page={page} />
      </HeroWords>
      {top.length === SPECS_ON_TOP ? (
        <dl className="ga-strip">
          {top.map((item, index) => (
            <div key={index}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}

// The problem in words first, then the answer with its price on one line.
export function HomeKitchenHero({ page, hero }: HeroProps) {
  return (
    <section className="lp-hero hk-hero" data-part="hero">
      <HeroWords page={page} hero={hero} />
      <div className="hk-photo">
        <PagePhoto src={page.product.photos[0]} alt={page.product.name} sizes={HALF} eager />
      </div>
      <div className="hk-buy">
        <div>
          <p className="lp-product-name">{page.product.name}</p>
          <PriceTag page={page} />
        </div>
        <OrderFacts page={page} />
        <OrderLink page={page} />
      </div>
    </section>
  );
}

// A letter: the headline is the picture, and the photo comes with a caption.
export function StoryHero({ page, hero }: HeroProps) {
  return (
    <section className="lp-hero st-hero" data-part="hero">
      <HeroWords page={page} hero={hero} />
      <figure>
        <PagePhoto src={page.product.photos[0]} alt={page.product.name} sizes="(min-width: 768px) 66vw, 100vw" eager />
        <figcaption>
          <span className="lp-product-name">{page.product.name}</span>
          <PriceTag page={page} />
          <OrderLink page={page} />
        </figcaption>
      </figure>
    </section>
  );
}
