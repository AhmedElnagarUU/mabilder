import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { PageForm } from "@/features/store-pages/components/page-form";
import { loadPageForm } from "@/features/store-pages/load-form";
import { readSlug } from "@/shared/slug";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/pages/[page]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("storePages.edit"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function EditStorePage({ params }: PageProps<"/[locale]/shop/settings/pages/[page]">) {
  const { locale, page: param } = await params;
  const slug = readSlug(param);
  setRequestLocale(locale);

  const user = await requirePageUser(locale, `/shop/settings/pages/${encodeURIComponent(slug)}`);
  const t = await getTranslations("shop.storePages");
  const loaded = await tryLoad(() => loadPageForm(user.id, slug));

  if (loaded && !loaded.data) {
    notFound();
  }

  return (
    <ShopPage title={<bdi>{loaded?.data?.page.title ?? t("edit")}</bdi>}>
      {loaded?.data ? <PageForm key={slug} {...loaded.data} /> : <LoadFailed />}
    </ShopPage>
  );
}
