// Luxury beauty: near black, soft metal, high-contrast serif, centred, one product in focus.
import { Bodoni_Moda, El_Messiri, Manrope } from "next/font/google";
import Link from "next/link";
import { CartLink } from "../components/cart-link";
import { cardParts, type ProductCardProps } from "../components/card-parts";
import { Photo } from "../components/photo";
import { storeHref } from "../links";
import type { BannerProps, HeaderProps, StyleKit } from "./kit";

const display = Bodoni_Moda({ subsets: ["latin"], variable: "--f-noir-display", preload: false, adjustFontFallback: false });
const body = Manrope({ subsets: ["latin"], variable: "--f-noir-body", preload: false, adjustFontFallback: false });
const arabic = El_Messiri({ subsets: ["arabic"], variable: "--f-noir-arabic", preload: false, adjustFontFallback: false });

function Header({ store }: HeaderProps) {
  return (
    <header className="s-wrap grid grid-cols-[3.5rem_minmax(0,1fr)_3.5rem] items-center border-b border-line py-3">
      <span />
      <Link href={storeHref(store.slug)} className="flex min-h-11 min-w-0 items-center justify-center ps-[0.14em] text-center font-display text-lg tracking-[0.14em] break-words uppercase md:ps-[0.22em] md:text-2xl md:tracking-[0.22em]">
        {store.name}
      </Link>
      <CartLink slug={store.slug} className="flex min-h-11 items-center justify-end gap-1.5 text-accent-text" />
    </header>
  );
}

function Banner({ store, headline, tagline, action }: BannerProps) {
  return (
    <section className={`noir-banner ${store.coverUrl ? "noir-banner-cover" : "noir-banner-type"}`}>
      {store.coverUrl ? (
        <>
          <Photo src={store.coverUrl} alt="" eager width={1600} height={1000} className="absolute inset-0 h-full w-full" />
          <span aria-hidden className="noir-veil" />
        </>
      ) : (
        <span aria-hidden className="noir-monogram">
          {Array.from(store.name.trim())[0]}
        </span>
      )}
      <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5 px-5 text-center">
        <span aria-hidden className="noir-rule" />
        <h1 className="font-display text-4xl leading-tight break-words md:text-6xl">{headline}</h1>
        <p className="text-muted md:text-lg">{tagline}</p>
        <a href="#products" className="s-button">
          {action}
        </a>
      </div>
    </section>
  );
}

async function ProductCard(props: ProductCardProps) {
  const { product } = props;
  const { href, badge, price } = await cardParts(props);

  return (
    <li className="s-card">
      <Link href={href} className="s-card-link flex flex-col items-center gap-4 text-center">
        <span className="s-card-media relative block w-full border border-line p-2">
          <Photo src={product.photos[0]} alt={product.name} eager={props.eager} height={1125} className="aspect-[4/5] w-full" />
          {badge}
        </span>
        <span className="font-display text-2xl leading-snug break-words">{product.name}</span>
        {price}
      </Link>
    </li>
  );
}

export const noir: StyleKit = {
  fontClass: `${display.variable} ${body.variable} ${arabic.variable}`,
  Header,
  Banner,
  ProductCard,
  gridClass: "s-grid s-grid-noir",
};
