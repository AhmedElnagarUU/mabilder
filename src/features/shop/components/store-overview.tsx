import { useLocale, useTranslations } from "next-intl";
import { nichePhoto } from "@/features/stores/niches";
import { formatMoney } from "@/features/stores/money";
import { deliverySummary, placesOf } from "@/features/stores/shipping";
import type { Store } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { WarmLink } from "@/shared/i18n/warm-link";
import { Icon } from "@/shared/ui/icon";
import { BusinessCard } from "./business-card";
import { ClosedNotice } from "./closed-notice";
import { storeNavItems } from "./nav-items";
import { panel, primaryButton } from "./styles";

function CustomizeCard({ photo }: { photo: string }) {
  const t = useTranslations("shop.overview");
  const nav = useTranslations("shop.nav");

  return (
    <section className="overflow-hidden rounded-panel border border-accent bg-white/[0.02]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo} alt="" className="h-40 w-full object-cover" />
      <div className="p-4">
        <h2 className="text-lg font-medium text-ink">{t("customizeTitle")}</h2>
        <p className="mt-1 text-[15px] text-muted">{t("customizeText")}</p>
        <Link href="/shop/customize" className={`${primaryButton} mt-4 w-full gap-2`}>
          <Icon name="brush" className="h-4 w-4" />
          {nav("customize")}
        </Link>
      </div>
    </section>
  );
}

// "26 governorates, from EGP 50", or the one price.
function useShippingWords(store: Store): string {
  const t = useTranslations("shop.shipping");
  const info = useTranslations("storefront.info");
  const locale = useLocale() === "ar" ? "ar" : "en";
  const summary = deliverySummary(store);
  const places = placesOf(store);
  const price = "fee" in summary ? info(summary.text, { fee: formatMoney(summary.fee, store.currency, locale) }) : info(summary.text);

  return places ? t("summary", { count: places.length, price }) : price;
}

function StorePages({ themeName, shipping }: { themeName: string; shipping: string }) {
  const t = useTranslations("shop.overview");
  const nav = useTranslations("shop.nav");

  return (
    <nav aria-label={nav("store")} className={`${panel} py-1`}>
      <ul className="divide-y divide-line-soft">
        {storeNavItems.map((item) => (
          <li key={item.key}>
            <WarmLink href={item.href} className="flex min-h-[4.25rem] items-center gap-4 rounded-lg py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
              <Icon name={item.icon} className="h-5 w-5 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block text-base text-ink">{nav(item.key)}</span>
                <span className="block text-[14px] break-words text-muted">{t(`about.${item.key}`, { theme: themeName, shipping })}</span>
              </span>
              <Icon name="chevron" className="h-4 w-4 shrink-0 -rotate-90 text-muted rtl:rotate-90" />
            </WarmLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// The first page of My store: what the store is about, Customize, then a list of the store's other pages.
export function StoreOverview({ store }: { store: Store }) {
  const styles = useTranslations("shop.styles");
  const shipping = useShippingWords(store);

  return (
    <div className="space-y-4">
      {store.closedReason ? <ClosedNotice reason={store.closedReason} /> : null}
      <BusinessCard category={store.category} />
      <CustomizeCard photo={store.coverUrl ?? nichePhoto(store.category)} />
      {/* Isolated, so that a name in the other language does not move the words around it. */}
      <StorePages themeName={`\u2068${store.design?.name ?? styles(`${store.style}.name`)}\u2069`} shipping={shipping} />
    </div>
  );
}
