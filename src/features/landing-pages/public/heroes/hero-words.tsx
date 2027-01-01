import type { HeroProps } from "./hero";

export function HeroWords({ page, hero, children }: HeroProps & { children?: React.ReactNode }) {
  return (
    <div className="lp-hero-words">
      {hero.badge ? <p className="lp-badge">{hero.badge}</p> : null}
      <h1>{hero.headline || page.product.name}</h1>
      {hero.text ? <p className="lp-lead">{hero.text}</p> : null}
      {children}
    </div>
  );
}
