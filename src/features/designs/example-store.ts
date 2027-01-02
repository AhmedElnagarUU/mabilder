// The example store of a theme: made here, never saved, and seen only in a preview. It has no customer data and no phone.
import { getTranslations } from "next-intl/server";
import { unsavedCategories } from "../categories/unsaved";
import type { PublicProduct } from "../products/types";
import { readyEnding, type StoreEnding } from "../stores/ending";
import { emptySeo, noPixels } from "../stores/marketing";
import { nichePhoto } from "../stores/niches";
import { readyShipping } from "../stores/shipping";
import { extraGoods, extraPhoto, isExtraGood, themeExample, type ExampleStyle, type Good } from "../stores/theme-examples";
import type { PublicStore, StoreLocale, StoreStyle } from "../stores/types";
import type { StorePreview } from "./service";

const PRICES = [45000, 89000, 32000, 120000, 64000];

// Nobody answers the phone of an example, so nothing links to WhatsApp.
const ending: StoreEnding = {
  ...readyEnding,
  menu: { hidden: true, text: "" },
  notes: { ...readyEnding.notes, questions: { hidden: true, title: "", text: "" } },
  footer: { ...readyEnding.footer, whatsapp: { hidden: true, text: "" } },
};

async function exampleProducts(goods: Good[], locale: StoreLocale): Promise<PublicProduct[]> {
  const t = await getTranslations({ locale, namespace: "examples" });
  const niches = await getTranslations({ locale, namespace: "shop.categories" });

  return goods.map((good, index) => ({
    id: `example-${good}`,
    name: t(`goods.${good}`),
    description: "",
    price: PRICES[index % PRICES.length],
    oldPrice: null,
    sizes: [],
    category: isExtraGood(good) ? t(`groups.${extraGoods[good]}`) : niches(good),
    photos: [isExtraGood(good) ? extraPhoto(good) : nichePhoto(good)],
    seoTitle: "",
    seoDescription: "",
    soldOut: false,
  }));
}

export async function exampleStore(style: StoreStyle, locale: StoreLocale): Promise<StorePreview | null> {
  const example = themeExample(style);

  if (!example) {
    return null;
  }

  const t = await getTranslations({ locale, namespace: "examples" });
  const products = await exampleProducts(example.goods, locale);
  const store: PublicStore = {
    id: `example-${style}`,
    slug: `example-${style}`,
    name: t(`names.${style as ExampleStyle}`),
    category: example.category,
    locale,
    currency: "EGP",
    whatsapp: "",
    showWhatsapp: false,
    style,
    accent: null,
    headline: "",
    tagline: "",
    coverUrl: null,
    deliveryFee: 0,
    shipping: readyShipping,
    seo: emptySeo,
    pixels: noPixels,
    design: null,
    logo: null,
    ending,
    categories: unsavedCategories([], products.map(({ category }) => category)).map((category) => ({
      ...category,
      photoUrl: products.find((product) => product.category === category.name)!.photos[0],
    })),
    pages: [],
  };

  return { store, products };
}
