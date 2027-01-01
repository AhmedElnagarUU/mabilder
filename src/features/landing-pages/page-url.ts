const storesDomain = (process.env.NEXT_PUBLIC_STORES_DOMAIN ?? "").trim().toLowerCase();
// Two letters, so it can never be a store: store addresses have three or more.
const OFFER_NAME = "go";

// "preview" is the address of drafts; the others are paths the app answers on every host.
const reservedPageSlugs = new Set(["preview", "offer", "api", "admin"]);

function appAddress(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/+$/, "");
}

export function isReservedPageSlug(slug: string): boolean {
  return reservedPageSlugs.has(slug);
}

export function pageUrl(slug: string): string {
  if (!storesDomain) {
    return `${appAddress()}/offer/${slug}`;
  }

  const protocol = /(^|\.)localhost(:\d+)?$/.test(storesDomain) ? "http" : "https";
  return `${protocol}://${OFFER_NAME}.${storesDomain}/${slug}`;
}

export function pagePreviewUrl(previewKey: string): string {
  return `${appAddress()}/offer/preview/${previewKey}`;
}

export function isOfferHost(host: string | null): boolean {
  return storesDomain !== "" && host?.toLowerCase() === `${OFFER_NAME}.${storesDomain}`;
}
