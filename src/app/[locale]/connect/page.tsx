import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ConnectForm } from "@/features/agents/components/connect-form";
import { ConsentDetails } from "@/features/agents/components/consent-details";
import { checkAuthorizeRequest } from "@/features/agents/oauth/service";
import { AuthPageShell } from "@/features/auth/components/auth-page-shell";
import { requirePageUser } from "@/features/auth/session";
import { Link } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/connect">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "agents.meta" });

  return { title: t("connect"), robots: { index: false, follow: false } };
}

// The whole query must survive signing in.
function connectPath(query: Record<string, string | string[] | undefined>): string {
  const search = new URLSearchParams();

  for (const [name, value] of Object.entries(query)) {
    for (const item of [value].flat()) {
      if (item !== undefined) {
        search.append(name, item);
      }
    }
  }

  return `/connect?${search.toString()}`;
}

export default async function ConnectPage({ params, searchParams }: PageProps<"/[locale]/connect">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const query = await searchParams;
  const user = await requirePageUser(locale, connectPath(query));
  const t = await getTranslations("agents.connect");
  const checked = await checkAuthorizeRequest(query);
  const footer = (
    <Link href="/help/ai-agents" className="inline-flex min-h-11 items-center underline underline-offset-4">
      {t("guide")}
    </Link>
  );

  if (!checked.ok) {
    return (
      <AuthPageShell eyebrow={t("eyebrow")} title={t("invalidTitle")} intro={t("invalidIntro")} footer={footer}>
        <p role="alert" className="text-[15px] leading-[1.6] text-danger">
          {t("invalidBody")}
        </p>
      </AuthPageShell>
    );
  }

  return (
    <AuthPageShell eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} footer={footer}>
      <div className="space-y-6">
        <ConsentDetails clientName={checked.clientName} returnHost={checked.returnHost} email={user.email} />
        <ConnectForm request={checked.request} />
      </div>
    </AuthPageShell>
  );
}
