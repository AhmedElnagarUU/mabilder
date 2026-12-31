import { useTranslations } from "next-intl";
import type { Order } from "@/features/orders/types";
import type { Product } from "@/features/products/types";
import { formatMoney } from "@/features/stores/money";
import { storeUrl } from "@/features/stores/store-url";
import type { Store, StoreLocale } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { nextStep, type NextStep } from "../next-step";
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
    <section className="space-y-4 rounded-card border border-accent/25 bg-accent/[0.07] p-5">
      <div>
        <h2 className="text-xl font-medium text-ink">{t(`${step}.title`)}</h2>
        <p className="mt-1 text-[15px] text-soft">{t(`${step}.body`)}</p>
      </div>
      <NextStepAction step={step} store={store} />
    </section>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className={`${panel} block text-center`}>
      <span className="block text-2xl font-medium text-ink">{value}</span>
      <span className="mt-1 block text-[15px] leading-snug text-muted">{label}</span>
    </Link>
  );
}

export function HomeView({
  store,
  products,
  latestOrders,
  newOrders,
  locale,
}: {
  store: Store;
  products: Product[];
  latestOrders: Order[];
  newOrders: number;
  locale: StoreLocale;
}) {
  const t = useTranslations("shop.home");
  const orders = useTranslations("shop.orders");
  const live = products.filter((product) => product.active);

  return (
    <div className="space-y-4">
      <NextStepCard step={nextStep(store.published, products)} store={store} />

      <div className="grid grid-cols-3 gap-2">
        <Stat label={t("newOrders")} value={newOrders} href="/shop/orders" />
        <Stat label={t("productsLive")} value={live.length} href="/shop/products" />
        <Stat label={t("soldOut")} value={live.filter((product) => product.stock === 0).length} href="/shop/products" />
      </div>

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
