import type { Metadata } from "next";
import { storeUrl } from "../stores/store-url";
import type { PublicStore } from "../stores/types";
import { storeIcon } from "./logo";

type PageMetadata = {
  store: PublicStore;
  title: string;
  description: string;
  image: string | null;
  path?: string;
};

export function pageMetadata({ store, title, description, image, path = "" }: PageMetadata): Metadata {
  const url = `${storeUrl(store.slug)}${path}`;
  // Without a configured app URL there is no absolute address to point to.
  const canonical = url.startsWith("http") ? url : undefined;

  const icon = storeIcon(store);

  return {
    title,
    description,
    icons: icon ? { icon, apple: icon } : undefined,
    verification: store.seo.googleVerification ? { google: store.seo.googleVerification } : undefined,
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      siteName: store.name,
      title,
      description,
      url: canonical,
      images: image ? [image] : undefined,
    },
  };
}
