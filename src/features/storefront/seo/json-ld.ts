// Structured data for search engines. Only facts the store holds: never ratings or reviews.
import type { PublicProduct } from "../../products/types";
import { moneyToInput } from "../../stores/money";
import { storeUrl } from "../../stores/store-url";
import type { PublicCategory, PublicStore } from "../../stores/types";
import { categoryPath } from "../links";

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

// The same path as the one written at the top of the page.
function pathJsonLd(store: PublicStore, pages: { name: string; path: string }[]): object {
  return {
    "@context": context,
    "@type": "BreadcrumbList",
    itemListElement: [{ name: store.name, path: "" }, ...pages].map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${storeUrl(store.slug)}${path}`,
    })),
  };
}

export function productJsonLd(store: PublicStore, product: PublicProduct): object[] {
  const url = `${storeUrl(store.slug)}/p/${product.id}`;
  const description = product.seoDescription || product.description;
  const category = store.categories.find(({ name }) => name === product.category);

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
    pathJsonLd(store, [...(category ? [{ name: category.name, path: categoryPath(category.slug) }] : []), { name: product.name, path: `/p/${product.id}` }]),
  ];
}

export function categoryJsonLd(store: PublicStore, category: PublicCategory): object[] {
  const path = categoryPath(category.slug);

  return [
    {
      "@context": context,
      "@type": "CollectionPage",
      name: category.name,
      url: `${storeUrl(store.slug)}${path}`,
      ...(category.description && { description: category.description }),
      inLanguage: store.locale,
    },
    pathJsonLd(store, [{ name: category.name, path }]),
  ];
}

// A page with words, or the page with all products.
export function wordPageJsonLd(store: PublicStore, name: string, path: string): object[] {
  return [pathJsonLd(store, [{ name, path }])];
}

export function questionsJsonLd(questions: { question: string; answer: string }[]): object[] {
  return questions.length > 0
    ? [
        {
          "@context": context,
          "@type": "FAQPage",
          mainEntity: questions.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
        },
      ]
    : [];
}
