// Read from the server on every visit, so they are not loaded ahead.
export const freshPaths = ["/shop", "/shop/orders"];

// The name of each page in the header. The longest path that fits wins, so a page inside another one comes first.
const crumbs = {
  "/shop": "shop.nav.home",
  "/shop/orders": "shop.nav.orders",
  "/shop/products": "shop.nav.products",
  "/shop/products/new": "shop.nav.addProduct",
  "/shop/categories": "shop.nav.categories",
  "/shop/pages": "shop.pages.title",
  "/shop/agents": "agents.links.menu",
  "/shop/designs": "shop.designs.pageTitle",
  "/shop/settings": "shop.nav.store",
  "/shop/settings/general": "shop.nav.general",
  "/shop/settings/business": "shop.business.title",
  "/shop/settings/themes": "shop.nav.themes",
  "/shop/settings/pages": "shop.nav.pages",
  "/shop/settings/shipping": "shop.nav.shipping",
  "/shop/settings/features": "shop.nav.features",
  "/shop/settings/seo": "shop.nav.seo",
  "/shop/settings/pixels": "shop.nav.pixels",
  "/billing": "billing.breadcrumb",
} as const;

export type CrumbKey = (typeof crumbs)[keyof typeof crumbs];

export function crumbKey(pathname: string): CrumbKey {
  const paths = (Object.keys(crumbs) as (keyof typeof crumbs)[]).filter((path) => pathname === path || pathname.startsWith(`${path}/`));
  const [longest] = paths.sort((a, b) => b.length - a.length);

  return crumbs[longest ?? "/shop"];
}
