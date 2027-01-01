// No photo: the words, then the goods at once.
import { HeroText } from "./hero-text";
import { headlineSize } from "./letters";
import type { HeroProps } from "./types";

export function WordsHero(props: HeroProps) {
  return (
    <section className="h-big h-words" style={headlineSize(props.headline)}>
      <HeroText {...props} />
    </section>
  );
}
