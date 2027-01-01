import type { Metadata } from "next";
import type { PublicPage } from "../types";
import { findSection } from "./sections";

const DESCRIPTION_LENGTH = 170;

export function offerMetadata(page: PublicPage): Metadata {
  const hero = findSection(page, "hero");
  const title = hero?.headline || page.product.name;
  const description = (hero?.text || page.product.description).slice(0, DESCRIPTION_LENGTH) || page.product.name;
  const image = page.product.photos[0];
  // Without a configured app URL there is no absolute address to point to.
  const canonical = page.url.startsWith("http") ? page.url : undefined;

  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: { type: "website", siteName: page.store?.name, title, description, url: canonical, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
  };
}
