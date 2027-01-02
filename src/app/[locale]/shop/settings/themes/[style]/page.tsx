import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { ThemeReview } from "@/features/designs/components/themes/theme-review";
import { findTheme, themeReviewPath } from "@/features/designs/theme-choice";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { tryLoad } from "@/features/shop/load";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";
import { Logo } from "@/shared/ui/logo";

type Props = PageProps<"/[locale]/shop/settings/themes/[style]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, style } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  const theme = findTheme(style);

  return { title: theme ? t(`styles.${theme}.name`) : t("themes.pageTitle"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";

// The theme fills the whole screen, so the frame of the other pages is not around it.
export default async function ThemeReviewPage({ params }: Props) {
  const { locale, style } = await params;
  setRequestLocale(locale);

  const theme = findTheme(style);

  if (!theme) {
    notFound();
  }

  const user = await requirePageUser(locale, themeReviewPath(theme));
  const loaded = await tryLoad(() => getOwnerStore(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  if (!loaded?.data) {
    return (
      <main className="mx-auto w-full max-w-md space-y-6 px-4 py-4">
        <Logo href="/shop" />
        <LoadFailed />
      </main>
    );
  }

  return <ThemeReview style={theme} inUse={loaded.data.style === theme && !loaded.data.design} />;
}
