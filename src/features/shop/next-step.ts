export type NextStep = "add_product" | "show_product" | "publish" | "share";

export function nextStep(published: boolean, products: readonly { active: boolean }[]): NextStep {
  if (products.length === 0) {
    return "add_product";
  }

  // Publishing needs at least one product that customers can see.
  if (!published) {
    return products.some((product) => product.active) ? "publish" : "show_product";
  }

  return "share";
}
