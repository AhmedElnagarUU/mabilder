// Playful and bold: colour blocks, heavy rounded type, big corners, sticker prices.
import { Baloo_Bhaijaan_2, Nunito } from "next/font/google";
import Link from "next/link";
import { CartLink } from "../components/cart-link";
import { cardParts, type ProductCardProps } from "../components/card-parts";
import { Photo } from "../components/photo";
import { storeHref } from "../links";
import type { BannerProps, HeaderProps, StyleKit } from "./kit";

const display = Baloo_Bhaijaan_2({
  subsets: ["latin", "arabic"],
  variable: "--f-pop-display",
  preload: false,
  adjustFontFallback: false,
});
const body = Nunito({ subsets: ["latin"], variable: "--f-pop-body", preload: false, adjustFontFallback: false });

function Header({ store }: HeaderProps) {
  return (
    <header className="s-wrap pt-3">
      <div className="flex items-center justify-between gap-3 rounded-full border-2 border-ink bg-surface py-1.5 ps-5 pe-1.5">
        <Link href={storeHref(store.slug)} className="flex min-h-11 min-w-0 items-center font-display text-xl leading-tight font-extrabold break-words md:text-2xl">
          {store.name}
        </Link>
        <CartLink slug={store.slug} className="flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-accent px-4 font-bold text-on-accent" />
      </div>
    </header>
  );
}

function Banner({ store, headline, tagline, action, note, delivery }: BannerProps) {
  return (
    <section className="s-wrap grid gap-3 pt-3 md:grid-cols-12">
      <div
        className={`relative flex flex-col items-start gap-4 overflow-hidden rounded-[2rem] bg-accent p-6 text-on-accent md:p-12 ${
          store.coverUrl ? "md:col-span-7" : "md:col-span-9 md:min-h-96 md:justify-center"
        }`}
      >
        <h1 className="relative font-display text-5xl leading-[1.05] font-extrabold break-words md:text-7xl">{headline}</h1>
        <p className="relative max-w-md text-lg font-semibold">{tagline}</p>
        <a href="#products" className="s-pill">
          {action}
        </a>
      </div>
      {store.coverUrl ? (
        <Photo src={store.coverUrl} alt="" eager className="aspect-square w-full rounded-[2rem] md:col-span-5 md:h-full" />
      ) : (
        <div className="grid grid-cols-2 gap-3 md:col-span-3 md:grid-cols-1">
          <p className="pop-shape pop-shape-sun">{delivery}</p>
          <p className="pop-shape pop-shape-note">{note}</p>
        </div>
      )}
    </section>
  );
}

async function ProductCard(props: ProductCardProps) {
  const { product } = props;
  const { href, badge, price } = await cardParts(props);

  return (
    <li className="s-card">
      <Link href={href} className="s-card-link flex h-full flex-col gap-2">
        <span className="s-card-media relative block rounded-[1.75rem] p-2">
          <Photo src={product.photos[0]} alt={product.name} eager={props.eager} height={900} className="aspect-square w-full rounded-[1.35rem]" />
          {badge}
          <span className="s-sticker">{price}</span>
        </span>
        <span className="s-card-text px-2 pt-3 font-display text-lg leading-tight font-bold break-words">{product.name}</span>
      </Link>
    </li>
  );
}

export const pop: StyleKit = {
  fontClass: `${display.variable} ${body.variable}`,
  Header,
  Banner,
  ProductCard,
  gridClass: "s-grid s-grid-pop",
};
