import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getPreview } from "@/features/designs/service";
import { ProductView } from "@/features/storefront/components/views/product-view";

export default async function PreviewProductPage({
  params,
}: {
  params: Promise<{ token: string; productId: string }>;
}) {
  const { token, productId } = await params;
  const preview = await getPreview(token);
  const product = preview?.products.find((item) => item.id === productId);

  if (!preview || !product) {
    notFound();
  }

  setRequestLocale(preview.store.locale);

  return (
    <ProductView store={preview.store} products={preview.products} product={product} base={`/preview/${token}`} />
  );
}
