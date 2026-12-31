// Quiet editorial fashion: serif display, thin rules, tall photos, square corners, asymmetry.
import Link from "next/link";
import { HeaderCart } from "../components/cart-link";
import { cardParts, type ProductCardProps } from "../components/card-parts";
import { Photo } from "../components/photo";
import { pageHref } from "../links";
import type { BannerProps, HeaderProps } from "./kit";

export function Header({ store, base }: HeaderProps) {
  return (
    <header className="s-wrap flex items-center justify-between gap-4 border-b border-line py-3">
      <Link href={pageHref(store.slug, base)} className="flex min-h-11 min-w-0 items-center font-display text-2xl tracking-wide break-words md:text-3xl">
        {store.name}
      </Link>
      <HeaderCart slug={store.slug} base={base} className="flex min-h-11 min-w-11 shrink-0 items-center justify-end gap-2" />
    </header>
  );
}

export function Banner({ store, headline, tagline, action }: BannerProps) {
  return (
    <section className="s-wrap grid gap-x-6 gap-y-8 pt-12 pb-4 md:grid-cols-12 md:pt-24">
      <h1
        className={`font-display leading-[0.95] font-normal break-words ${
          store.coverUrl ? "text-5xl md:col-span-6 md:text-7xl" : "text-6xl md:col-span-10 md:text-9xl"
        }`}
      >
        {headline}
      </h1>
      {store.coverUrl ? (
        <Photo
          src={store.coverUrl}
          alt=""
          eager
          className="aspect-[3/4] w-[86%] justify-self-end md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1 md:w-full"
        />
      ) : null}
      <div
        className={`flex flex-col items-start gap-5 border-t border-line pt-5 ${
          store.coverUrl ? "md:col-span-5 md:col-start-2 md:self-end" : "md:col-span-4 md:col-start-8"
        }`}
      >
        <p className="text-lg text-muted">{tagline}</p>
        <a href="#products" className="s-link">
          {action}
        </a>
      </div>
    </section>
  );
}

export async function ProductCard(props: ProductCardProps) {
  const { product } = props;
  const { href, badge, price } = await cardParts(props);

  return (
    <li className="s-card">
      <Link href={href} className="s-card-link flex flex-col gap-3">
        <span className="s-card-media relative block">
          <Photo src={product.photos[0]} alt={product.name} eager={props.eager} className="aspect-[3/4] w-full" />
          {badge}
        </span>
        <span className="s-card-text flex flex-col gap-1 border-t border-line pt-2">
          <span className="font-display text-xl leading-tight break-words md:text-2xl">{product.name}</span>
          {price}
        </span>
      </Link>
    </li>
  );
}
