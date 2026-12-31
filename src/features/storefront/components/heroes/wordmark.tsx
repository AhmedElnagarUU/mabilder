// The store name across the whole width, then the photo and the words.
import type { CSSProperties } from "react";
import { coverOf } from "../../look";
import { Photo } from "../photo";
import { HeroText } from "./hero-text";
import type { HeroProps } from "./types";

export function WordmarkHero(props: HeroProps) {
  const { store } = props;
  const letters = Math.max(4, Array.from(store.name).length);

  return (
    <section className="s-wrap h-wordmark">
      <p className="h-wordmark-name" style={{ "--letters": letters } as CSSProperties}>
        {store.name}
      </p>
      <Photo src={coverOf(store)} alt="" eager width={1600} height={900} className="h-wordmark-photo" />
      <HeroText {...props} />
    </section>
  );
}
