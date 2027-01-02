// A store's own sitemap.xml and robots.txt. They read the same cached store as its pages.
import { storeUrl } from "../../stores/store-url";
import { loadStorefront } from "../data";
import { categoryPath } from "../links";
import { productsPath } from "../page-links";
import { sitemapXml, storeRobotsText, storeSitemapUrls } from "./sitemap";

const notFound = () => new Response(null, { status: 404 });

export async function storeSitemapResponse(slug: string): Promise<Response> {
  const storefront = await loadStorefront(slug);

  if (!storefront) {
    return notFound();
  }

  const { store, products } = storefront;
  const paths = [
    productsPath,
    ...store.pages.map((page) => `/${encodeURIComponent(page.slug)}`),
    ...store.categories.map((category) => categoryPath(category.slug)),
    ...products.map(({ id }) => `/p/${id}`),
  ];
  const urls = storeSitemapUrls(storeUrl(slug), paths);
  return new Response(sitemapXml(urls), { headers: { "content-type": "application/xml; charset=utf-8" } });
}

export async function storeRobotsResponse(slug: string): Promise<Response> {
  if (!(await loadStorefront(slug))) {
    return notFound();
  }

  return new Response(storeRobotsText(storeUrl(slug)), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
