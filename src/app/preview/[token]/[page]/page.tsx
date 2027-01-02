import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { openPreview } from "@/features/designs/open-preview";
import { PageView } from "@/features/storefront/components/views/page-view";
import { loadStorePage } from "@/features/storefront/data";
import { readSlug } from "@/shared/slug";

export default async function PreviewWordsPage({ params }: { params: Promise<{ token: string; page: string }> }) {
  const { token, page: param } = await params;
  const preview = await openPreview(token);
  const page = preview && (await loadStorePage(preview.store, readSlug(param)));

  if (!preview || !page) {
    notFound();
  }

  setRequestLocale(preview.store.locale);

  return <PageView store={preview.store} page={page} base={`/preview/${token}`} />;
}
