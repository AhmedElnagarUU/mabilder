// A magazine opening: large words, then a wide photo, with the short text to one side.
import { coverOf } from "../../look";
import { Photo } from "../photo";
import type { HeroProps } from "./types";

export function EditorialHero({ store, headline, tagline, action }: HeroProps) {
  return (
    <section className="s-wrap h-editorial">
      <h1>{headline}</h1>
      <div className="h-editorial-side">
        <p>{tagline}</p>
        <a href="#products" className="s-textlink">
          {action}
        </a>
      </div>
      <Photo src={coverOf(store)} alt="" eager width={1600} height={1000} className="h-editorial-photo" />
    </section>
  );
}
