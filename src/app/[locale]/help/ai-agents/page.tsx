import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CodeBlock } from "@/features/agents/components/code-block";
import { GuideConnect } from "@/features/agents/components/guide-connect";
import { GuideSection } from "@/features/agents/components/guide-section";
import { GuideUsage } from "@/features/agents/components/guide-usage";
import { mcpUrl } from "@/features/agents/urls";
import { Link } from "@/shared/i18n/navigation";
import { LocaleSwitcher } from "@/shared/i18n/locale-switcher";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Logo } from "@/shared/ui/logo";

export async function generateMetadata({ params }: PageProps<"/[locale]/help/ai-agents">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "agents.meta" });

  return { title: t("guide"), description: t("description") };
}

export default async function AgentsGuidePage({ params }: PageProps<"/[locale]/help/ai-agents">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("agents.guide");
  const address = mcpUrl();

  return (
    <div className="relative min-h-screen">
      <div aria-hidden className="studio-grid pointer-events-none fixed inset-0 z-0" />
      <div className="relative z-10 mx-auto w-full max-w-2xl px-4 pb-12 sm:px-6">
        <header className="flex h-16 items-center justify-between gap-4">
          <Logo />
          <LocaleSwitcher className={buttonClass("secondary", "sm", "h-11 px-3.5")} />
        </header>

        <main className="space-y-4">
          <Link href="/" className={buttonClass("ghost", "md", "-ms-4")}>
            <Icon name="arrow" className="h-4 w-4 rotate-180 rtl:rotate-0" />
            {t("back")}
          </Link>
          <h1 className="font-display text-[clamp(30px,4vw,42px)] leading-[1.1] font-light tracking-[-0.045em] text-ink">
            {t("title")}
          </h1>
          <GuideSection title={t("what.title")}>
            <p>{t("what.body")}</p>
          </GuideSection>
          <GuideSection title={t("before.title")}>
            <p>{t("before.account")}</p>
            <p>{t("before.address")}</p>
            <CodeBlock code={address} />
          </GuideSection>
          <GuideConnect address={address} />
          <GuideUsage />
        </main>
      </div>
    </div>
  );
}
