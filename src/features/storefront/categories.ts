import type { PublicProduct } from "../products/types";

// In the order the products come, which is also the order of the filter buttons.
export function categoriesOf(products: PublicProduct[]): string[] {
  return [...new Set(products.map((product) => product.category).filter(Boolean))];
}
