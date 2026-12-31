const storesDomain = (process.env.NEXT_PUBLIC_STORES_DOMAIN ?? "").trim().toLowerCase();

// Names that must never become a store address.
const reservedSlugs = new Set([
  "www", "app", "admin", "api", "mail", "smtp", "ftp", "cdn", "assets", "static", "image", "images", "img",
  "store", "stores", "shop",
  "dashboard", "help", "support", "blog", "status", "billing", "login", "account", "bochke", "dev", "test",
]);

export function isReservedSlug(slug: string): boolean {
  return reservedSlugs.has(slug);
}

// "" on a store subdomain, "/store/<slug>" when no stores domain is configured. Never depends on the
// request, because store pages are cached.
export function storeBasePath(slug: string): string {
  return storesDomain ? "" : `/store/${slug}`;
}

export function storeUrl(slug: string): string {
  if (!storesDomain) {
    return `${(process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/+$/, "")}/store/${slug}`;
  }

  const protocol = /(^|\.)localhost(:\d+)?$/.test(storesDomain) ? "http" : "https";
  return `${protocol}://${slug}.${storesDomain}`;
}

// "www." belongs to the app, but sign-in works on one address only.
export function isWwwHost(host: string | null): boolean {
  return storesDomain !== "" && host?.toLowerCase() === `www.${storesDomain}`;
}

// The store named by a request host, or null when the host is not a store address.
export function slugFromHost(host: string | null): string | null {
  if (!storesDomain || !host) {
    return null;
  }

  const suffix = `.${storesDomain}`;
  const name = host.toLowerCase();
  const slug = name.endsWith(suffix) ? name.slice(0, -suffix.length) : "";

  return slug && !slug.includes(".") && !isReservedSlug(slug) ? slug : null;
}
