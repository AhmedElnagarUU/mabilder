// The root layout of a customer store: there is no shared layout above it.
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { Footer } from "@/features/storefront/components/footer";
import { WhatsappButton } from "@/features/storefront/components/whatsapp-button";
import { loadStorefront } from "@/features/storefront/data";
import { storeStyleKits } from "@/features/storefront/styles/registry";
import { accentStyle } from "@/features/storefront/styles/theme";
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
  const store = storefront?.store;
  // An unknown store has no language or style; the not-found page uses these.
  const locale = store?.locale ?? "en";
  const style = store?.style ?? "atelier";
  const kit = storeStyleKits[style];

  setRequestLocale(locale);

  const messages = await getMessages({ locale });
  const t = await getTranslations({ locale, namespace: "storefront.nav" });

  return (
    <html lang={locale} dir={getDirection(locale)} data-scroll-behavior="smooth" className={kit.fontClass}>
      <body data-style={style} lang={locale} style={store ? accentStyle(store) : undefined}>
        <NextIntlClientProvider locale={locale} messages={{ storefront: messages.storefront }}>
          {store ? <kit.Header store={store} /> : null}
          <main>{children}</main>
          {store ? (
            <>
              <Footer store={store} />
              <WhatsappButton phone={store.whatsapp} label={t("whatsapp")} />
            </>
          ) : null}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
