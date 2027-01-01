// The store name across the whole width, then the photo and the words.
import type { CSSProperties } from "react";
import { coverOf } from "../../look";
import { Photo } from "../photo";
import { HeroText } from "./hero-text";
import { letterCount } from "./letters";
import type { HeroProps } from "./types";

export function WordmarkHero(props: HeroProps) {
  const { store } = props;

  return (
    <section className="s-wrap h-wordmark">
      <p className="h-wordmark-name" style={{ "--letters": letterCount(store.name) } as CSSProperties}>
        {store.name}
      </p>
      <Photo src={coverOf(store)} alt="" eager width={1600} height={900} className="h-wordmark-photo" />
      <HeroText {...props} />
    </section>
  );
}
