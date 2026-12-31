// A photo card set into the page, with the words inside it.
import { coverOf } from "../../look";
import { Photo } from "../photo";
import { HeroText } from "./hero-text";
import type { HeroProps } from "./types";

export function CardHero(props: HeroProps) {
  return (
    <section className="s-wrap h-card">
      <div className="h-card-box">
        <Photo src={coverOf(props.store)} alt="" eager width={1600} height={1000} className="h-card-photo" />
        <HeroText {...props} light />
      </div>
    </section>
  );
}
