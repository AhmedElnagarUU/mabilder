import type { HeroProps } from "./types";

// The product a first screen shows: the featured one, else the first that can be bought.
export function heroProduct({ store, products }: Pick<HeroProps, "store" | "products">) {
  const featured = store.design?.sections.find((section) => section.type === "featured");

  return products.find((item) => item.id === featured?.productId) ?? products.find((item) => !item.soldOut);
}
