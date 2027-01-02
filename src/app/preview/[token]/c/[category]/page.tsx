import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { readSlug } from "@/features/categories/slug";
import { openPreview } from "@/features/designs/open-preview";
import { CategoryView } from "@/features/storefront/components/views/category-view";

export default async function PreviewCategoryPage({ params }: { params: Promise<{ token: string; category: string }> }) {
  const { token, category: param } = await params;
  const preview = await openPreview(token);
  const category = preview?.store.categories.find((item) => item.slug === readSlug(param));

  if (!preview || !category) {
    notFound();
  }

  setRequestLocale(preview.store.locale);

  return <CategoryView store={preview.store} products={preview.products} category={category} base={`/preview/${token}`} />;
}
