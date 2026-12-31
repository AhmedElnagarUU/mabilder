// A filled bar in the accent colour.
import Link from "next/link";
import { pageHref } from "../../links";
import type { HeaderProps } from "../../styles/kit";
import { HeaderCart } from "../cart-link";

export function BarHeader({ store, base }: HeaderProps) {
  return (
    <header className="hd-bar">
      <div className="s-wrap flex items-stretch justify-between gap-3">
        <Link href={pageHref(store.slug, base)} className="hd-bar-name">
          {store.name}
        </Link>
        <HeaderCart slug={store.slug} base={base} className="hd-bar-cart" />
      </div>
    </header>
  );
}
