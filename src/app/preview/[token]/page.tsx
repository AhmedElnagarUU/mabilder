import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { openPreview } from "@/features/designs/open-preview";
import { HomeView } from "@/features/storefront/components/views/home-view";

export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const preview = await openPreview(token);

  if (!preview) {
    notFound();
  }

  setRequestLocale(preview.store.locale);

  return <HomeView store={preview.store} products={preview.products} base={`/preview/${token}`} />;
}
