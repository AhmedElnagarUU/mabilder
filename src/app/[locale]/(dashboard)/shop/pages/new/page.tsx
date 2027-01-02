import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { CreatePageForm } from "@/features/landing-pages/editor/create-page-form";
import { loadPageMessages } from "@/features/landing-pages/editor/load-messages";
import { toStoreProducts } from "@/features/landing-pages/editor/product-choice";
import { listPages } from "@/features/landing-pages/service";
import { MAX_PAGES, pageTemplates } from "@/features/landing-pages/types";
import { getOwnerProducts } from "@/features/products/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/pages/new">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.pages" });

  return { title: t("new"), description: t("subtitle") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

async function loadStart(userId: string) {
  const [pages, owned] = await Promise.all([listPages(userId), getOwnerProducts(userId)]);
  return { full: pages.length >= MAX_PAGES, store: toStoreProducts(owned) };
}

export default async function NewLandingPagePage({ params, searchParams }: PageProps<"/[locale]/shop/pages/new">) {
  const { locale } = await params;
  const { template } = await searchParams;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/pages/new");
  const t = await getTranslations("shop.pages");
  const [loaded, messages] = await Promise.all([tryLoad(() => loadStart(user.id)), loadPageMessages()]);

  // The list explains the limit and helps to make room.
  if (loaded?.data.full) {
    return redirect({ href: "/shop/pages", locale });
  }

  return (
    <ShopPage title={t("new")}>
      {loaded ? (
        <CreatePageForm
          initialTemplate={pageTemplates.find((name) => name === template) ?? null}
          store={loaded.data.store}
          messages={messages}
        />
      ) : (
        <LoadFailed />
      )}
    </ShopPage>
  );
}
