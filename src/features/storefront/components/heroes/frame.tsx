// One photo in a shaped frame, off centre, with a caption beside it.
import { fitText } from "../../fit";
import { Arrow } from "../arrow";
import { Photo } from "../photo";
import { PosterHero } from "./poster";
import type { HeroProps } from "./types";

export function FrameHero(props: HeroProps) {
  const { store, products, headline, tagline, action, note } = props;
  const photo = store.coverUrl ?? products[0]?.photos[0];

  if (!photo) {
    return <PosterHero {...props} />;
  }

  return (
    <section className="s-wrap h-frame">
      <h1 className="h-frame-title s-fit" style={fitText(headline)}>
        {headline}
      </h1>
      <figure className="h-frame-figure">
        <span aria-hidden className="h-frame-block s-textured" />
        <Photo src={photo} alt="" eager width={1000} height={1250} className="h-frame-photo" />
      </figure>
      <div className="h-frame-caption">
        <p className="h-frame-tagline">{tagline}</p>
        <p className="text-muted">{note}</p>
        <a href="#products" className="h-textlink">
          {action} <Arrow />
        </a>
      </div>
    </section>
  );
}
