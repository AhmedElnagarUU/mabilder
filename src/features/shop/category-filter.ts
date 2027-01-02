// The buttons above the product list: every category with how many products it has, and those without one.
export type ProductGroup = { category: string; count: number };

// "" is the group without a category, always last. Empty when no product has a category: there is nothing to choose.
export function productGroups(products: { category: string }[], categories: string[]): ProductGroup[] {
  const groups = [...categories, ""]
    .map((category) => ({ category, count: products.filter((product) => product.category === category).length }))
    .filter(({ count }) => count > 0);

  return groups.some(({ category }) => category) ? groups : [];
}
