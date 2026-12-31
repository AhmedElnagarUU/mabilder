// The root layout of a design preview: the store as a draft would make it look.
import type { Metadata } from "next";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { getPreview } from "@/features/designs/service";
import { Footer } from "@/features/storefront/components/footer";
import { storeFrame } from "@/features/storefront/styles/design-theme";
import { headerParts } from "@/features/storefront/styles/parts";
import { resolveLook } from "@/features/storefront/look";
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
  const store = (await getPreview(token))?.store;
  const locale = store?.locale ?? "en";

  setRequestLocale(locale);

  const messages = await getMessages({ locale });
  const t = await getTranslations({ locale, namespace: "storefront.preview" });
  const frame = storeFrame(store);
  const Header = store ? headerParts[resolveLook(store).header] : null;

  return (
    <html lang={locale} dir={getDirection(locale)} data-scroll-behavior="smooth" className={frame.className}>
      <body {...frame.body} lang={locale}>
        <NextIntlClientProvider locale={locale} messages={{ storefront: messages.storefront }}>
          {store && Header ? (
            <>
              <p className="s-preview-bar">{t("bar")}</p>
              <Header store={store} base={`/preview/${token}`} />
            </>
          ) : null}
          <main>{children}</main>
          {store ? <Footer store={store} /> : null}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
