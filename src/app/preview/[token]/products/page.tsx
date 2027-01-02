import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { openPreview } from "@/features/designs/open-preview";
import { ProductsView } from "@/features/storefront/components/views/products-view";

export default async function PreviewProductsPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const preview = await openPreview(token);

  if (!preview) {
    notFound();
  }

  setRequestLocale(preview.store.locale);

  return <ProductsView store={preview.store} products={preview.products} base={`/preview/${token}`} />;
}
