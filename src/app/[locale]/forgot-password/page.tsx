import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthPageShell } from "@/features/auth/components/auth-page-shell";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { canSendEmail } from "@/features/notifications/email";
import { Link } from "@/shared/i18n/navigation";

// Whether email is set up is known when the server runs, not when the app is built.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/forgot-password">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth.forgot" });

  return { title: t("title") };
}

export default async function ForgotPasswordPage({ params }: PageProps<"/[locale]/forgot-password">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("auth");

  return (
    <AuthPageShell
      eyebrow={t("signIn.eyebrow")}
      title={t("forgot.title")}
      intro={t("forgot.intro")}
      footer={
        <Link href="/sign-in" className="font-medium text-ink underline decoration-line underline-offset-4">
          {t("forgot.back")}
        </Link>
      }
    >
      {canSendEmail() ? <ForgotPasswordForm /> : <p className="text-sm leading-6 text-soft">{t("forgot.unavailable")}</p>}
    </AuthPageShell>
  );
}
