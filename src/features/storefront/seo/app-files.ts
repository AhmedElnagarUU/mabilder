// The sitemap and robots rules of the app itself.
import { unstable_cache } from "next/cache";
import type { MetadataRoute } from "next";
import { routing } from "../../../shared/i18n/routing";
import { storeBasePath, storeUrl } from "../../stores/store-url";
import { listPublishedSlugs } from "../../stores/service";

const publicPages = ["", "/help/ai-agents"];
const privatePages = ["/shop", "/billing", "/admin", "/connect"];

const publishedSlugs = unstable_cache(listPublishedSlugs, ["sitemap-stores"], { revalidate: 3600 });

function appAddress(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/+$/, "");
}

// Stores with their own address have their own sitemap there.
async function storeAddresses(): Promise<string[]> {
  if (storeBasePath("any") === "") {
    return [];
  }

  return (await publishedSlugs()).map(storeUrl);
}

export async function appSitemap(): Promise<MetadataRoute.Sitemap> {
  const address = appAddress();

  if (!address) {
    return [];
  }

  const pages = routing.locales.flatMap((locale) => publicPages.map((path) => `${address}/${locale}${path}`));
  return [...pages, ...(await storeAddresses())].map((url) => ({ url }));
}

export function appRobots(): MetadataRoute.Robots {
  const address = appAddress();
  const localized = routing.locales.flatMap((locale) => privatePages.map((path) => `/${locale}${path}`));

  return {
    rules: { userAgent: "*", allow: "/", disallow: [...localized, "/api/", "/preview/"] },
    ...(address && { sitemap: `${address}/sitemap.xml` }),
  };
}
