import { escapeHtml } from "../../../shared/html";

export function sitemapXml(urls: string[]): string {
  const entries = urls.map((url) => `<url><loc>${escapeHtml(url)}</loc></url>`).join("");

  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`;
}

export function storeSitemapUrls(storeAddress: string, productIds: string[]): string[] {
  return [storeAddress, ...productIds.map((id) => `${storeAddress}/p/${id}`)];
}

export function storeRobotsText(storeAddress: string): string {
  return ["User-agent: *", "Allow: /", "Disallow: /api/", "Disallow: /preview/", `Sitemap: ${storeAddress}/sitemap.xml`, ""].join("\n");
}
