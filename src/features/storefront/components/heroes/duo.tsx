// The cover and one product side by side, with the words centred under them.
import Link from "next/link";
import { coverOf } from "../../look";
import { pageHref } from "../../links";
import { Photo } from "../photo";
import { HeroText } from "./hero-text";
import { SplitHero } from "./split";
import type { HeroProps } from "./types";

export function DuoHero(props: HeroProps) {
  const { store, products, base } = props;
  const product = products.find((item) => !item.soldOut);

  if (!product) {
    return <SplitHero {...props} />;
  }

  return (
    <section className="h-duo">
      <div className="h-duo-photos">
        <Photo src={coverOf(store)} alt="" eager width={1000} height={1200} className="h-duo-photo" />
        <Link href={pageHref(store.slug, base, `/p/${product.id}`)}>
          <Photo src={product.photos[0]} alt={product.name} eager width={1000} height={1200} className="h-duo-photo" />
        </Link>
      </div>
      <HeroText {...props} />
    </section>
  );
}
