export const productsPath = "/shop/products";
export const categoriesPath = "/shop/categories";
export const newCategoryPath = `${categoriesPath}/new`;
export const storePath = "/shop/settings";
export const generalPath = `${storePath}/general`;
export const businessPath = `${storePath}/business`;
export const shippingPath = `${storePath}/shipping`;
export const storePagesPath = `${storePath}/pages`;
export const themesPath = `${storePath}/themes`;

export function isInCategories(pathname: string): boolean {
  return pathname === categoriesPath || pathname.startsWith(`${categoriesPath}/`);
}

// The page My store and the pages inside it.
export function isInStore(pathname: string): boolean {
  return pathname === storePath || pathname.startsWith(`${storePath}/`);
}
