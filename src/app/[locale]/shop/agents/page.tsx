import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { listActions } from "@/features/agents/actions/service";
import { ActionList } from "@/features/agents/components/action-list";
import { CodeBlock } from "@/features/agents/components/code-block";
import { ConnectionList } from "@/features/agents/components/connection-list";
import { listConnections } from "@/features/agents/connections";
import { mcpUrl } from "@/features/agents/urls";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { panel, secondaryButton } from "@/features/shop/components/styles";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";
import { Link } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/agents">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "agents.meta" });

  return { title: t("list"), description: t("description") };
}

export const dynamic = "force-dynamic";

const steps = ["step1", "step2", "step3"] as const;

export default async function ShopAgentsPage({ params }: PageProps<"/[locale]/shop/agents">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop/agents");
  const t = await getTranslations("agents.list");
  const [loaded, actions] = await Promise.all([
    tryLoad(() => listConnections(user.id)),
    tryLoad(() => listActions(user.id)),
  ]);

  return (
    <ShopShell user={user} title={t("title")} subtitle={t("subtitle")}>
      <div className="max-w-xl space-y-8">
        <section className={`${panel} space-y-4`}>
          <h2 className="text-lg font-medium text-ink">{t("address")}</h2>
          <CodeBlock code={mcpUrl()} />
          <ol className="list-decimal space-y-2 ps-5 text-[15px] leading-[1.6] text-soft">
            {steps.map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ol>
          <Link href="/help/ai-agents" className={`${secondaryButton} w-full`}>
            {t("guide")}
          </Link>
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-medium text-ink">{t("connected")}</h2>
          {loaded ? <ConnectionList connections={loaded.data} /> : <LoadFailed />}
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-medium text-ink">{t("actions")}</h2>
          {actions ? <ActionList actions={actions.data} /> : <LoadFailed />}
        </section>
      </div>
    </ShopShell>
  );
}
