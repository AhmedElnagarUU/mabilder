export function usedCategories(products: { category: string }[]): string[] {
  return [...new Set(products.map((product) => product.category).filter(Boolean))];
}
