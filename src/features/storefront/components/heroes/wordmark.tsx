// The store name across the whole width, then the photo and the words.
import type { CSSProperties } from "react";
import { coverOf } from "../../look";
import { Photo } from "../photo";
import { HeroText } from "./hero-text";
import type { HeroProps } from "./types";

const WIDE_LETTERS = /[mwصضسش]/giu;

// About how many normal letters fit in the width of the name: a wide one counts for almost two.
function nameLength(name: string): number {
  return Math.max(4, Array.from(name).length + 0.7 * (name.match(WIDE_LETTERS)?.length ?? 0));
}

export function WordmarkHero(props: HeroProps) {
  const { store } = props;

  return (
    <section className="s-wrap h-wordmark">
      <p className="h-wordmark-name" style={{ "--letters": nameLength(store.name) } as CSSProperties}>
        {store.name}
      </p>
      <Photo src={coverOf(store)} alt="" eager width={1600} height={900} className="h-wordmark-photo" />
      <HeroText {...props} />
    </section>
  );
}
