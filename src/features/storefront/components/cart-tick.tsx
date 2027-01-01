"use client";

// The box of a product in a list: ticked when the product is in the customer's cart.
import { useCart } from "../cart-store";

export function CartTick({ slug, productId, label }: { slug: string; productId: string; label: string }) {
  const inCart = useCart(slug)?.some((line) => line.productId === productId) ?? false;

  return (
    <span className="s-tick" data-on={inCart || undefined}>
      {inCart ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}
