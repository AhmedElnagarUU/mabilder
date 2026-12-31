// A numbered list in large type of the categories, or else of the products.
import Link from "next/link";
import { categoriesOf } from "../../categories";
import { fitText } from "../../fit";
import { pageHref } from "../../links";
import { Arrow } from "../arrow";
import { Photo } from "../photo";
import { PosterHero } from "./poster";
import type { HeroProps } from "./types";

const MAX_ROWS = 6;

function rowsOf({ store, products, base }: HeroProps) {
  const categories = categoriesOf(products);

  return categories.length > 1
    ? categories.slice(0, MAX_ROWS).map((name, index) => ({ name, href: `#cat-${index}` }))
    : products.slice(0, MAX_ROWS).map((product) => ({ name: product.name, href: pageHref(store.slug, base, `/p/${product.id}`) }));
}

export function IndexHero(props: HeroProps) {
  const { store, products, headline, tagline } = props;
  const rows = rowsOf(props);
  const photo = store.coverUrl ?? products[0]?.photos[0];

  if (rows.length === 0) {
    return <PosterHero {...props} />;
  }

  return (
    <section className="s-wrap h-index">
      <h1 className="h-index-title s-fit" style={fitText(headline)}>
        {headline}
      </h1>
      <p className="h-index-tagline">{tagline}</p>
      <ol className="h-index-list">
        {rows.map((row, index) => (
          <li key={row.href}>
            <Link href={row.href}>
              <span aria-hidden className="h-index-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="h-index-name">{row.name}</span>
              <Arrow />
            </Link>
          </li>
        ))}
      </ol>
      {photo ? <Photo src={photo} alt="" eager className="h-index-photo" /> : null}
    </section>
  );
}
