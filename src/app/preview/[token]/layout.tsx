// The root layout of a design preview: the store as a draft would make it look.
import type { Metadata } from "next";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { openPreview } from "@/features/designs/open-preview";
import { LiveStore } from "@/features/designs/components/live-store";
import { StoreHeader } from "@/features/storefront/components/header";
import { Footer } from "@/features/storefront/components/footer";
import { storeFrame } from "@/features/storefront/styles/design-theme";
import { getDirection } from "@/shared/i18n/direction";
import "../../store/[slug]/storefront.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function PreviewLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const { store, products = [], kind = "design" } = (await openPreview(token)) ?? {};
  const locale = store?.locale ?? "en";

  setRequestLocale(locale);

  const messages = await getMessages({ locale });

  if (store && kind === "live") {
    return <LiveStore store={store} products={products} messages={{ storefront: messages.storefront }} />;
  }

  const t = await getTranslations({ locale, namespace: "storefront.preview" });
  const frame = storeFrame(store);

  return (
    <html lang={locale} dir={getDirection(locale)} data-scroll-behavior="smooth" className={frame.className}>
      <body {...frame.body} lang={locale}>
        <NextIntlClientProvider locale={locale} messages={{ storefront: messages.storefront }}>
          {store ? (
            <>
              {/* The Themes page says it itself, and the store in it works like the real one. */}
              {kind === "design" ? <p className="s-preview-bar">{t("bar")}</p> : null}
              <StoreHeader store={store} products={products} base={`/preview/${token}`} />
            </>
          ) : null}
          <main>{children}</main>
          {store && kind !== "picture" ? <Footer store={store} products={products} base={`/preview/${token}`} /> : null}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
