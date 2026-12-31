import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthPageShell } from "@/features/auth/components/auth-page-shell";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { Link } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/reset-password">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth.reset" });

  // The address holds a secret, so it is never passed on to another site.
  return { title: t("title"), referrer: "no-referrer", robots: { index: false } };
}

export default async function ResetPasswordPage({ params, searchParams }: PageProps<"/[locale]/reset-password">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const { token } = await searchParams;
  const t = await getTranslations("auth");

  return (
    <AuthPageShell
      eyebrow={t("signIn.eyebrow")}
      title={t("reset.title")}
      intro={t("reset.intro")}
      footer={
        <Link href="/forgot-password" className="font-medium text-ink underline decoration-line underline-offset-4">
          {t("reset.again")}
        </Link>
      }
    >
      {typeof token === "string" && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="text-sm leading-6 text-soft">{t("errors.invalid_link")}</p>
      )}
    </AuthPageShell>
  );
}
