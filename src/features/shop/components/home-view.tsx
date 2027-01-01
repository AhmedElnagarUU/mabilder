import { useTranslations } from "next-intl";
import { AgentCard } from "@/features/agents/components/agent-link";
import type { Order } from "@/features/orders/types";
import type { Product } from "@/features/products/types";
import { formatMoney } from "@/features/stores/money";
import { storeUrl } from "@/features/stores/store-url";
import type { Store, StoreLocale } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { Icon, type IconName } from "@/shared/ui/icon";
import { nextStep, type NextStep } from "../next-step";
import { ClosedNotice } from "./closed-notice";
import { LocalTime } from "./local-time";
import { PublishButton } from "./publish-button";
import { ShareLink } from "./share-link";
import { panel, primaryButton, quietButton } from "./styles";

function NextStepAction({ step, store }: { step: NextStep; store: Store }) {
  const t = useTranslations("shop.home");

  if (step === "publish") {
    return <PublishButton />;
  }

  if (step === "share") {
    return <ShareLink url={storeUrl(store.slug)} storeName={store.name} />;
  }

  return (
    <Link href={step === "add_product" ? "/shop/products/new" : "/shop/products"} className={`${primaryButton} w-full`}>
      {t(`steps.${step}.action`)}
    </Link>
  );
}

function NextStepCard({ step, store }: { step: NextStep; store: Store }) {
  const t = useTranslations("shop.home.steps");

  return (
    <section className="space-y-4 rounded-panel border border-line-soft bg-[radial-gradient(420px_240px_at_85%_-10%,rgba(227,201,160,0.14),transparent_70%),linear-gradient(160deg,rgba(255,255,255,0.04),rgba(255,255,255,0.012))] p-5">
      <div>
        <h2 className="text-xl font-medium text-ink">{t(`${step}.title`)}</h2>
        <p className="mt-1 text-[15px] text-soft">{t(`${step}.body`)}</p>
      </div>
      <NextStepAction step={step} store={store} />
    </section>
  );
}

function Stat({ label, value, href, icon }: { label: string; value: number; href: string; icon: IconName }) {
  return (
    <Link href={href} className={`${panel} block min-w-0 transition-colors hover:border-white/[0.16] max-sm:p-3`}>
      <span className="flex items-start justify-between gap-2 text-dim">
        <span className="text-[13px] leading-snug text-muted">{label}</span>
        <Icon name={icon} className="h-[14px] w-[14px] shrink-0" />
      </span>
      <span className="mt-3 block font-display text-[26px] leading-none font-light tracking-[-0.03em] text-[#f0f0ed]">
        {value}
      </span>
    </Link>
  );
}

// Phones have no room for it in the bottom menu.
function LandingPagesLink() {
  const t = useTranslations("shop.pages");

  return (
    <Link href="/shop/pages" className={`${panel} flex items-center gap-4 transition-colors hover:border-white/[0.16]`}>
      <Icon name="layers" className="h-6 w-6 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium text-ink">{t("title")}</span>
        <span className="block text-[15px] text-muted">{t("subtitle")}</span>
      </span>
      <Icon name="chevron" className="h-5 w-5 shrink-0 -rotate-90 text-muted rtl:rotate-90" />
    </Link>
  );
}

export function HomeView({
  store,
  products,
  latestOrders,
  newOrders,
  agentConnected,
  locale,
}: {
  store: Store;
  products: Product[];
  latestOrders: Order[];
  newOrders: number;
  agentConnected: boolean;
  locale: StoreLocale;
}) {
  const t = useTranslations("shop.home");
  const orders = useTranslations("shop.orders");
  const live = products.filter((product) => product.active);

  return (
    <div className="space-y-4">
      <AgentCard connected={agentConnected} />
      {store.closedReason ? (
        <ClosedNotice reason={store.closedReason} />
      ) : (
        <NextStepCard step={nextStep(store.published, products)} store={store} />
      )}

      <div className="grid grid-cols-3 gap-2.5">
        <Stat label={t("newOrders")} value={newOrders} href="/shop/orders" icon="receipt" />
        <Stat label={t("productsLive")} value={live.length} href="/shop/products" icon="tag" />
        <Stat
          label={t("soldOut")}
          value={live.filter((product) => product.stock === 0).length}
          href="/shop/products"
          icon="alert"
        />
      </div>

      <LandingPagesLink />

      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-medium text-ink">{t("latestOrders")}</h2>
          {latestOrders.length > 0 ? (
            <Link href="/shop/orders" className={quietButton}>
              {t("seeAll")}
            </Link>
          ) : null}
        </div>
        {latestOrders.length === 0 ? (
          <p className={`${panel} mt-2 text-[15px] text-muted`}>{t("noOrders")}</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {latestOrders.map((order) => (
              <li key={order.id}>
                <Link href="/shop/orders" className={`${panel} flex items-center justify-between gap-3`}>
                  <span className="min-w-0">
                    <span className="block truncate text-base text-ink">
                      #{order.number} · <bdi>{order.customer.name}</bdi>
                    </span>
                    <span className="block text-[15px] text-muted">
                      {orders(`status.${order.status}`)} · <LocalTime value={order.createdAt} />
                    </span>
                  </span>
                  <span className="shrink-0 text-base font-medium text-ink">
                    {formatMoney(order.total, order.currency, locale)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
