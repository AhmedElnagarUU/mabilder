// The name and price sit on the photo, on a solid label that keeps them readable.
import Link from "next/link";
import { cardParts, type ProductCardProps } from "../card-parts";
import { Photo } from "../photo";

export async function OverlayCard(props: ProductCardProps) {
  const { product } = props;
  const { href, badge, price } = await cardParts(props);

  return (
    <li className="s-card c-overlay">
      <Link href={href} className="s-card-link">
        <span className="s-card-media">
          <Photo src={product.photos[0]} alt={product.name} eager={props.eager} className="aspect-[3/4] w-full" />
          {badge}
        </span>
        <span className="s-card-text">
          <span className="c-name">{product.name}</span>
          {price}
        </span>
      </Link>
    </li>
  );
}
