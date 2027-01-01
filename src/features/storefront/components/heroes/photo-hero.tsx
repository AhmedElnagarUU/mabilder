// First screens made of the cover photo and the words. The style sheet places them by name (styles/css/first-screens.css).
import { coverOf } from "../../look";
import { Photo } from "../photo";
import { HeroText } from "./hero-text";
import { headlineSize } from "./letters";
import type { HeroProps } from "./types";

type Name = "shelf" | "window" | "melt" | "hang" | "fade" | "poster" | "inset";

export function photoHero(name: Name) {
  return function PhotoHero(props: HeroProps) {
    return (
      <section className={`h-big h-${name}`} style={headlineSize(props.headline)}>
        <Photo src={coverOf(props.store)} alt="" eager width={1600} height={1200} className="h-big-photo" />
        <HeroText {...props} light={name === "inset"} />
      </section>
    );
  };
}
