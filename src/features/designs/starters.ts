// Ready parts for the home page: true words and a fitting photo, so that a new part is never empty.
import type { PublicProduct } from "../products/types";
import type { DesignSection } from "../stores/design";
import { nicheGroups, nichePhoto, type StoreCategory } from "../stores/niches";
import type { Store } from "../stores/types";
import { categoriesOf } from "../storefront/categories";

export type SectionType = DesignSection["type"];
// A type that is missing here cannot be added: the store has nothing to show in it yet.
export type Starters = { [Type in SectionType]?: Extract<DesignSection, { type: Type }> };

export type StarterTexts = {
  headline: string;
  storyTitle: string;
  storyText: string;
  bannerTitle: string;
  bannerText: string;
  ticker: string[];
  questionsTitle: string;
  questions: { question: string; answer: string }[];
};

const GALLERY_PHOTOS = 4;

function samplePhotos(category: StoreCategory): string[] {
  const group = Object.values(nicheGroups).find((names: readonly StoreCategory[]) => names.includes(category)) ?? [];
  return [category, ...group.filter((name) => name !== category)].map(nichePhoto);
}

export function buildStarters(store: Pick<Store, "category">, products: PublicProduct[], texts: StarterTexts): Starters {
  const own = [...new Set(products.flatMap((product) => product.photos.slice(0, 1)))];
  const samples = samplePhotos(store.category);
  const gallery = own.length >= 2 ? own : samples;
  const featured = products.find((product) => !product.soldOut && product.photos.length > 0) ?? products[0];

  return {
    products: { type: "products" },
    banner: { type: "banner", title: texts.bannerTitle, text: texts.bannerText, photoUrl: own.at(-1) ?? samples[0] },
    story: { type: "story", title: texts.storyTitle, text: texts.storyText, photoUrl: samples[0] },
    gallery: { type: "gallery", photoUrls: gallery.slice(0, GALLERY_PHOTOS) },
    questions: { type: "questions", title: texts.questionsTitle, items: texts.questions },
    statement: { type: "statement", text: texts.headline },
    ticker: { type: "ticker", items: texts.ticker },
    ...(featured && { featured: { type: "featured", productId: featured.id } }),
    ...(categoriesOf(products).length > 1 && { categories: { type: "categories" } }),
  };
}
