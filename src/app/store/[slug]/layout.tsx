// The root layout of a customer store: there is no shared layout above it.
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { StoreHeader } from "@/features/storefront/components/header";
import { Footer } from "@/features/storefront/components/footer";
import { WhatsappButton } from "@/features/storefront/components/whatsapp-button";
import { loadClosedStoreLocale, loadStorefront } from "@/features/storefront/data";
import { Pixels } from "@/features/storefront/pixels/pixels";
import { storeFrame } from "@/features/storefront/styles/design-theme";
import { getDirection } from "@/shared/i18n/direction";
import "./storefront.css";

export const dynamic = "force-static";
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

export default async function StoreLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const storefront = await loadStorefront(slug);
  const { store, products = [] } = storefront ?? {};
  // Not published yet: still a 404, but the page says so in the store's language.
  const closedLocale = store ? null : await loadClosedStoreLocale(slug);
  // An unknown store has no language or style; the not-found page uses these.
  const locale = store?.locale ?? closedLocale ?? "en";
  const frame = storeFrame(store);

  setRequestLocale(locale);

  const messages = await getMessages({ locale });
  const texts = messages.storefront;
  const t = await getTranslations({ locale, namespace: "storefront.nav" });

  return (
    <html lang={locale} dir={getDirection(locale)} data-scroll-behavior="smooth" className={frame.className}>
      <body {...frame.body} lang={locale}>
        <NextIntlClientProvider locale={locale} messages={{ storefront: closedLocale ? { ...texts, notFound: texts.notOpen } : texts }}>
          {store && Object.values(store.pixels).some(Boolean) ? (
            <Pixels pixels={store.pixels} storeId={store.id} currency={store.currency} />
          ) : null}
          {store ? <StoreHeader store={store} products={products} /> : null}
          <main>{children}</main>
          {store ? (
            <>
              <Footer store={store} products={products} />
              {store.showWhatsapp ? <WhatsappButton phone={store.whatsapp} label={t("whatsapp")} /> : null}
            </>
          ) : null}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
