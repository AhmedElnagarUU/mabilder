export const storePath = "/shop/settings";

// The page My store and the pages inside it.
export function isInStore(pathname: string): boolean {
  return pathname === storePath || pathname.startsWith(`${storePath}/`);
}
