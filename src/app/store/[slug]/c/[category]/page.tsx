import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { readSlug } from "@/features/categories/slug";
import { CategoryView } from "@/features/storefront/components/views/category-view";
import { loadStorefront } from "@/features/storefront/data";
import { categoryPath } from "@/features/storefront/links";
import { pageMetadata } from "@/features/storefront/metadata";
import { categoryJsonLd } from "@/features/storefront/seo/json-ld";
import { JsonLd } from "@/features/storefront/seo/json-ld-script";

export const dynamic = "force-static";
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; category: string }> };

async function loadCategory(params: Props["params"]) {
  const { slug, category: param } = await params;
  const storefront = await loadStorefront(slug);
  const category = storefront?.store.categories.find((item) => item.slug === readSlug(param));

  return storefront && category ? { ...storefront, category } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await loadCategory(params);

  if (!found) {
    return {};
  }

  const { store, category } = found;
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.meta" });

  return pageMetadata({
    store,
    title: category.seoTitle || `${category.name} · ${store.name}`,
    description: category.seoDescription || category.description.slice(0, 160) || t("category", { category: category.name, name: store.name }),
    image: category.photoUrl,
    path: categoryPath(category.slug),
  });
}

export default async function CategoryPage({ params }: Props) {
  const found = await loadCategory(params);

  if (!found) {
    notFound();
  }

  const { store, products, category } = found;
  setRequestLocale(store.locale);

  return (
    <>
      <JsonLd data={categoryJsonLd(store, category)} />
      <CategoryView store={store} products={products} category={category} />
    </>
  );
}
