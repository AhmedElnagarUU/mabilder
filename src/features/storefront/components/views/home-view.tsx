// The home page of a store: its hero, then its sections in order, then how ordering works.
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { PublicProduct } from "../../../products/types";
import type { DesignSection } from "../../../stores/design";
import type { PublicStore } from "../../../stores/types";
import { designOf, sectionsOf } from "../../look";
import { heroParts } from "../../styles/parts";
import { Catalog } from "../catalog";
import { InfoStrip } from "../info-strip";
import { CategoriesSection } from "../sections/categories";
import { FeaturedSection } from "../sections/featured";
import { BannerSection, GallerySection, QuestionsSection, StatementSection, StorySection, TickerSection } from "../sections/words";

type Props = { store: PublicStore; products: PublicProduct[]; base?: string };

function Section({ section, store, products, base, action }: Props & { section: DesignSection; action: string }) {
  switch (section.type) {
    case "products":
      return <Catalog store={store} products={products} base={base} title={section.title} />;
    case "categories":
      return <CategoriesSection store={store} products={products} title={section.title} />;
    case "featured": {
      const product = products.find((item) => item.id === section.productId);
      return product ? <FeaturedSection store={store} product={product} title={section.title} base={base} /> : null;
    }
    case "story":
      return <StorySection section={section} />;
    case "banner":
      return <BannerSection section={section} action={action} />;
    case "gallery":
      return <GallerySection store={store} section={section} />;
    case "statement":
      return <StatementSection section={section} />;
    case "ticker":
      return <TickerSection section={section} />;
    case "questions":
      return <QuestionsSection section={section} />;
  }
}

// Names a part of the page, so that the Customize page can find it. It takes no space of its own.
function Part({ name, children }: { name: string | number; children: ReactNode }) {
  return (
    <div data-part={name} style={{ display: "contents" }}>
      {children}
    </div>
  );
}

export async function HomeView({ store, products, base }: Props) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const design = designOf(store);
  const Hero = heroParts[design.hero];
  const action = t("banner.shop");

  return (
    <>
      <Part name="hero">
        <Hero
          store={store}
          products={products}
          base={base}
          headline={store.headline || t(`fallback.${store.category}.headline`)}
          tagline={store.tagline || t(`fallback.${store.category}.tagline`)}
          action={design.button ?? action}
        />
      </Part>
      {sectionsOf(store, products).map((section, index) =>
        "hidden" in section && section.hidden ? null : (
          <Part key={index} name={index}>
            <Section section={section} store={store} products={products} base={base} action={action} />
          </Part>
        ),
      )}
      <Part name="info">
        <InfoStrip store={store} />
      </Part>
    </>
  );
}
