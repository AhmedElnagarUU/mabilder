import type { Product } from "../products/types";
import { MAX_LINE_QUANTITY } from "./limits";
import type { OrderItem, PlaceOrderInput } from "./types";

export type PricingProduct = Pick<Product, "id" | "name" | "price" | "sizes" | "photos">;

export type PricingResult =
  | { ok: true; items: OrderItem[]; subtotal: number; deliveryFee: number; total: number }
  | { ok: false; code: "out_of_stock"; productIds: string[] }
  | { ok: false; code: "invalid_request"; errors: { path: string; message: string }[] };

type Lines = PlaceOrderInput["items"];

function invalid(path: string, message: string): PricingResult {
  return { ok: false, code: "invalid_request", errors: [{ path, message }] };
}

// Several sizes of one product share its stock.
export function quantitiesByProduct(items: { productId: string; quantity: number }[]): Map<string, number> {
  const totals = new Map<string, number>();

  for (const item of items) {
    totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);
  }

  return totals;
}

// A product the browser asks for but `products` lacks is deleted or hidden: it cannot be bought.
export function priceOrder(lines: Lines, products: PricingProduct[], deliveryOf: (subtotal: number) => number): PricingResult {
  const byId = new Map(products.map((product) => [product.id, product]));
  const missing = [...new Set(lines.map((line) => line.productId).filter((id) => !byId.has(id)))];

  if (missing.length > 0) {
    return { ok: false, code: "out_of_stock", productIds: missing };
  }

  const items = new Map<string, OrderItem>();

  for (const [index, line] of lines.entries()) {
    const product = byId.get(line.productId) as PricingProduct;
    // A product without sizes ignores a size left over from an old cart.
    const size = product.sizes.length > 0 ? line.size : null;

    if (product.sizes.length > 0 && (!size || !product.sizes.includes(size))) {
      return invalid(`items.${index}.size`, "Choose one of the sizes.");
    }

    const key = JSON.stringify([product.id, size]);
    const quantity = (items.get(key)?.quantity ?? 0) + line.quantity;

    if (quantity > MAX_LINE_QUANTITY) {
      return invalid(`items.${index}.quantity`, `Order at most ${MAX_LINE_QUANTITY} of one item.`);
    }

    items.set(key, {
      productId: product.id,
      name: product.name,
      photo: product.photos[0],
      size,
      unitPrice: product.price,
      quantity,
    });
  }

  const merged = [...items.values()];
  const subtotal = merged.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = deliveryOf(subtotal);

  return { ok: true, items: merged, subtotal, deliveryFee, total: subtotal + deliveryFee };
}
