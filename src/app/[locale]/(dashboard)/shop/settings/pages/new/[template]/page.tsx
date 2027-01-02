import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { PageForm } from "@/features/store-pages/components/page-form";
import { loadNewPageForm } from "@/features/store-pages/load-form";
import { toTemplate } from "@/features/store-pages/names";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/pages/new/[template]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("storePages.add"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function NewStorePage({ params }: PageProps<"/[locale]/shop/settings/pages/new/[template]">) {
  const { locale, template: param } = await params;
  const template = toTemplate(param);
  setRequestLocale(locale);

  if (!template) {
    notFound();
  }

  const user = await requirePageUser(locale, `/shop/settings/pages/new/${template}`);
  const t = await getTranslations("shop.storePages");
  const loaded = await tryLoad(() => loadNewPageForm(user.id, template));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopPage title={t("add")}>
      {loaded?.data ? <PageForm {...loaded.data} /> : <LoadFailed />}
    </ShopPage>
  );
}
