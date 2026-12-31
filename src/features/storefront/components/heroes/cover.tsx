// The photo fills the first screen, with the words on its darkened lower part.
import { coverOf } from "../../look";
import { Photo } from "../photo";
import { HeroText } from "./hero-text";
import type { HeroProps } from "./types";

export function CoverHero(props: HeroProps) {
  return (
    <section className="h-cover">
      <Photo src={coverOf(props.store)} alt="" eager width={1600} height={1100} className="h-cover-photo" />
      <HeroText {...props} light />
    </section>
  );
}
