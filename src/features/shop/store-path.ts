export const storePath = "/shop/settings";
export const generalPath = `${storePath}/general`;
export const businessPath = `${storePath}/business`;
export const shippingPath = `${storePath}/shipping`;
export const themesPath = `${storePath}/themes`;

// The page My store and the pages inside it.
export function isInStore(pathname: string): boolean {
  return pathname === storePath || pathname.startsWith(`${storePath}/`);
}
