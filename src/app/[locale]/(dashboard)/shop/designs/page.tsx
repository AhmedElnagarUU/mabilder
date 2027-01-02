import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { DesignHowTo } from "@/features/designs/components/design-how-to";
import { DraftList } from "@/features/designs/components/draft-list";
import { listDrafts } from "@/features/designs/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/designs">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("designs.pageTitle"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function ShopDesignsPage({ params }: PageProps<"/[locale]/shop/designs">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/designs");
  const t = await getTranslations("shop.designs");
  const loaded = await tryLoad(() => listDrafts(user.id));

  if (loaded && !loaded.data.ok) {
    return redirect({ href: "/shop/new", locale });
  }

  const drafts = loaded?.data.ok ? loaded.data.value : null;

  return (
    <ShopPage title={t("pageTitle")} subtitle={t("subtitle")}>
      {drafts ? (
        <div className="space-y-6">
          {drafts.length > 0 ? <DraftList drafts={drafts} /> : null}
          <DesignHowTo empty={drafts.length === 0} />
        </div>
      ) : (
        <LoadFailed />
      )}
    </ShopPage>
  );
}
