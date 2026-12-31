import type { HeroProps } from "./types";

type Props = Pick<HeroProps, "headline" | "tagline" | "action"> & { light?: boolean };

export function HeroText({ headline, tagline, action, light = false }: Props) {
  return (
    <div className="h-text">
      <h1>{headline}</h1>
      <p>{tagline}</p>
      <a href="#products" className={light ? "s-button s-button-light" : "s-button"}>
        {action}
      </a>
    </div>
  );
}
