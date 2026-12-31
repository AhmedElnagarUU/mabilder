// Half photo, half colour, with the headline crossing from one into the other.
import { fitText } from "../../fit";
import { Photo } from "../photo";
import { PosterHero } from "./poster";
import type { HeroProps } from "./types";

export function SplitHero(props: HeroProps) {
  const { store, products, headline, tagline, action } = props;
  const photo = store.coverUrl ?? products[0]?.photos[0];

  if (!photo) {
    return <PosterHero {...props} />;
  }

  return (
    <section className="h-split">
      <Photo src={photo} alt="" eager width={1000} height={1250} className="h-split-photo" />
      <div className="h-split-side s-textured">
        <h1 className="h-split-title s-fit" style={fitText(headline)}>
          <span>{headline}</span>
        </h1>
        <p className="h-split-tagline">{tagline}</p>
        <a href="#products" className="s-button h-split-action">
          {action}
        </a>
      </div>
    </section>
  );
}
