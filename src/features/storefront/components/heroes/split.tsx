// Words on the soft colour beside an upright photo.
import { coverOf } from "../../look";
import { Photo } from "../photo";
import { HeroText } from "./hero-text";
import type { HeroProps } from "./types";

export function SplitHero(props: HeroProps) {
  return (
    <section className="h-split">
      <Photo src={coverOf(props.store)} alt="" eager width={1200} height={1300} className="h-split-photo" />
      <HeroText {...props} />
    </section>
  );
}
