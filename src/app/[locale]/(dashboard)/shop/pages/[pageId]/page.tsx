import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { loadPageMessages } from "@/features/landing-pages/editor/load-messages";
import { PageEditor } from "@/features/landing-pages/editor/page-editor";
import { toPageStore, toStoreProducts } from "@/features/landing-pages/editor/product-choice";
import { getPage } from "@/features/landing-pages/service";
import { getOwnerProducts } from "@/features/products/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/pages/[pageId]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.pages" });

  return { title: t("editTitle"), description: t("subtitle") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

async function loadEditor(userId: string, pageId: string) {
  const [page, owned] = await Promise.all([getPage(userId, pageId), getOwnerProducts(userId)]);
  return { page, owned };
}

export default async function EditLandingPagePage({ params }: PageProps<"/[locale]/shop/pages/[pageId]">) {
  const { locale, pageId } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, `/shop/pages/${pageId}`);
  const t = await getTranslations("shop.pages");
  const [loaded, messages] = await Promise.all([tryLoad(() => loadEditor(user.id, pageId)), loadPageMessages()]);

  if (loaded && !loaded.data.page) {
    notFound();
  }

  const page = loaded?.data.page;
  const owned = loaded?.data.owned ?? null;

  return (
    <ShopPage
     
      title={page?.name ?? t("editTitle")}
      action={
        <Link href="/shop/pages" className={buttonClass("secondary", "md", "shrink-0")}>
          {t("all")}
        </Link>
      }
    >
      {page ? (
        <PageEditor
          key={page.id}
          initialPage={page}
          store={toPageStore(owned?.store ?? null)}
          products={toStoreProducts(owned)}
          messages={messages}
        />
      ) : (
        <LoadFailed />
      )}
    </ShopPage>
  );
}
