// The store's logo, or its name when it has none.
import Link from "next/link";
import type { PublicStore } from "../../stores/types";
import { plateColor } from "../logo";

export function HeaderName({ store, href }: { store: PublicStore; href: string }) {
  const { logo, name } = store;

  if (!logo) {
    return (
      <Link href={href} className="hd-name">
        {name}
      </Link>
    );
  }

  return (
    <Link href={href} className="hd-name hd-logo" data-size={logo.size} style={logo.plate ? { background: plateColor(logo) } : undefined} data-plate={logo.plate || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo.url} alt={name} width={logo.width} height={logo.height} />
    </Link>
  );
}
