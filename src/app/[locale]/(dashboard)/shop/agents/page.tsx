import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { listActions } from "@/features/agents/actions/service";
import { ActionList } from "@/features/agents/components/action-list";
import { ConnectGuide } from "@/features/agents/components/connect-guide";
import { ConnectionList } from "@/features/agents/components/connection-list";
import { CopyButton } from "@/features/agents/components/copy-button";
import { listConnections } from "@/features/agents/connections";
import { mcpUrl } from "@/features/agents/urls";
import { requirePageUser } from "@/features/auth/session";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { panel } from "@/features/shop/components/styles";
import { tryLoad } from "@/features/shop/load";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/agents">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "agents.meta" });

  return { title: t("list"), description: t("description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function ShopAgentsPage({ params }: PageProps<"/[locale]/shop/agents">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/agents");
  const [t, start, guide, loaded, actions] = await Promise.all([
    getTranslations("agents.list"),
    getTranslations("agents.start"),
    getTranslations("agents.guide"),
    tryLoad(() => listConnections(user.id)),
    tryLoad(() => listActions(user.id)),
  ]);

  return (
    <ShopPage title={t("title")} subtitle={t("subtitle")}>
      <div className="grid items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
        <section className="gold-edge min-w-0 space-y-3 rounded-panel p-4 sm:p-5 lg:col-span-2">
          <h2 className="text-lg font-medium text-ink">{start("copy")}</h2>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <p dir="ltr" className="grid min-h-[52px] items-center overflow-x-auto rounded-xl border border-line bg-white/[0.04] px-4 font-mono text-[13px] whitespace-nowrap text-accent sm:text-[15px]">
              {mcpUrl()}
            </p>
            <CopyButton text={mcpUrl()} label={start("copyButton")} strong />
          </div>
        </section>
        <ConnectGuide />
        <div className="min-w-0 space-y-6">
          <section className={`${panel} space-y-1`}>
            <h2 className="text-lg font-medium text-ink">{start("try")}</h2>
            <p className="text-base text-accent">{guide("examples.look")}</p>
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
      </div>
    </ShopPage>
  );
}
