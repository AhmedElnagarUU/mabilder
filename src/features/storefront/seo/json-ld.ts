// Structured data for search engines. Only facts the store holds: never ratings or reviews.
import type { PublicProduct } from "../../products/types";
import { moneyToInput } from "../../stores/money";
import { storeUrl } from "../../stores/store-url";
import type { PublicStore } from "../../stores/types";

const context = "https://schema.org";

// The result is safe inside a <script> element: no text can close it.
export function toJsonLdText(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function storeJsonLd(store: PublicStore): object[] {
  const url = storeUrl(store.slug);
  const description = store.seo.description || store.tagline;

  return [
    {
      "@context": context,
      "@type": "Store",
      name: store.name,
      url,
      ...(description && { description }),
      ...(store.logo && { logo: store.logo.url }),
      ...(store.coverUrl && { image: store.coverUrl }),
    },
    { "@context": context, "@type": "WebSite", name: store.name, url, inLanguage: store.locale },
  ];
}

export function productJsonLd(store: PublicStore, product: PublicProduct): object[] {
  const url = `${storeUrl(store.slug)}/p/${product.id}`;
  const description = product.seoDescription || product.description;

  return [
    {
      "@context": context,
      "@type": "Product",
      name: product.name,
      ...(description && { description }),
      image: product.photos,
      offers: {
        "@type": "Offer",
        url,
        price: moneyToInput(product.price, store.currency),
        priceCurrency: store.currency,
        availability: `${context}/${product.soldOut ? "OutOfStock" : "InStock"}`,
      },
    },
    {
      "@context": context,
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: store.name, item: storeUrl(store.slug) },
        { "@type": "ListItem", position: 2, name: product.name, item: url },
      ],
    },
  ];
}
