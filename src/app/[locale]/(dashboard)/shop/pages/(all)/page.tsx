import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { loadPageMessages } from "@/features/landing-pages/editor/load-messages";
import { PageList } from "@/features/landing-pages/editor/page-list";
import { listPages } from "@/features/landing-pages/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/pages">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.pages" });

  return { title: t("title"), description: t("subtitle") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

// Open to sellers without a store too.
export default async function LandingPagesPage({ params }: PageProps<"/[locale]/shop/pages">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/pages");
  const t = await getTranslations("shop.pages");
  const [loaded, messages] = await Promise.all([tryLoad(() => listPages(user.id)), loadPageMessages()]);

  return (
    <ShopPage title={t("title")} subtitle={t("subtitle")}>
      {loaded ? <PageList initialPages={loaded.data} messages={messages} /> : <LoadFailed />}
    </ShopPage>
  );
}
