// Three product photos laid over one another, with the headline between them.
import Link from "next/link";
import { fitText } from "../../fit";
import { pageHref } from "../../links";
import { Photo } from "../photo";
import { PosterHero } from "./poster";
import type { HeroProps } from "./types";

const places = ["h-collage-a", "h-collage-b", "h-collage-c"];

export function CollageHero(props: HeroProps) {
  const { store, products, headline, tagline, action, base } = props;
  const shown = products.slice(0, places.length);

  if (shown.length === 0) {
    return <PosterHero {...props} />;
  }

  return (
    <section className={`s-wrap h-collage h-collage-${shown.length}`}>
      {shown.map((product, index) => (
        <Link key={product.id} href={pageHref(store.slug, base, `/p/${product.id}`)} className={`h-collage-item ${places[index]}`}>
          <Photo src={product.photos[0]} alt={product.name} eager={index < 2} className="h-collage-photo" />
        </Link>
      ))}
      <h1 className="h-collage-title s-textured s-fit" style={fitText(headline)}>
        {headline}
      </h1>
      <div className="h-collage-text">
        <p>{tagline}</p>
        <a href="#products" className="s-button">
          {action}
        </a>
      </div>
    </section>
  );
}
