import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PageView } from "@/features/storefront/components/views/page-view";
import { loadStorefront, loadStorePage } from "@/features/storefront/data";
import { pageMetadata } from "@/features/storefront/metadata";
import { questionsJsonLd, wordPageJsonLd } from "@/features/storefront/seo/json-ld";
import { JsonLd } from "@/features/storefront/seo/json-ld-script";
import { readSlug } from "@/shared/slug";

export const dynamic = "force-static";
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; page: string }> };

async function loadPage(params: Props["params"]) {
  const { slug, page: param } = await params;
  const store = (await loadStorefront(slug))?.store;
  const page = store && (await loadStorePage(store, readSlug(param)));

  return page ? { store, page, path: `/${encodeURIComponent(page.slug)}` } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await loadPage(params);

  if (!found) {
    return {};
  }

  const { store, page, path } = found;

  return pageMetadata({
    store,
    title: page.seoTitle || `${page.title} · ${store.name}`,
    description: page.seoDescription || page.text.slice(0, 160) || page.title,
    image: page.photoUrl ?? store.coverUrl,
    path,
  });
}

export default async function StoreWordsPage({ params }: Props) {
  const found = await loadPage(params);

  if (!found) {
    notFound();
  }

  const { store, page, path } = found;
  setRequestLocale(store.locale);

  return (
    <>
      <JsonLd data={[...wordPageJsonLd(store, page.title, path), ...questionsJsonLd(page.questions)]} />
      <PageView store={store} page={page} />
    </>
  );
}
