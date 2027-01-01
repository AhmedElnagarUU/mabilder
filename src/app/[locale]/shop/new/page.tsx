import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CreateStoreForm } from "@/features/shop/components/create-store-form";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { quietButton } from "@/features/shop/components/styles";
import { tryLoad } from "@/features/shop/load";
import { requirePageUser } from "@/features/auth/session";
import { getOwnerStore } from "@/features/stores/service";
import { Link, redirect } from "@/shared/i18n/navigation";
import { Logo } from "@/shared/ui/logo";
import { LocaleSwitcher } from "@/shared/i18n/locale-switcher";
import { buttonClass } from "@/shared/ui/button";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/new">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("create"), description: t("description") };
}

export const dynamic = "force-dynamic";

// No bottom menu here: there is no store to manage yet.
export default async function NewStorePage({ params }: PageProps<"/[locale]/shop/new">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/new");
  const t = await getTranslations("shop.create");
  const pages = await getTranslations("shop.pages");
  const loaded = await tryLoad(() => getOwnerStore(user.id));

  if (loaded?.data) {
    return redirect({ href: "/shop", locale });
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10">
      <header className="flex items-center justify-between gap-3 py-3">
        <Logo href="/shop" />
        <LocaleSwitcher className={buttonClass("secondary", "md", "px-4")} />
      </header>
      <main>
        <h1 className="mb-4 font-display text-2xl font-medium text-ink">{t("title")}</h1>
        {loaded ? <CreateStoreForm /> : <LoadFailed />}
        <Link href="/shop/pages" className={`${quietButton} mt-4 w-full whitespace-normal!`}>
          {pages("withoutStore")}
        </Link>
      </main>
    </div>
  );
}
