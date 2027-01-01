// The document around a landing page: its language, its direction and the words it needs.
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { getDirection } from "../../../shared/i18n/direction";
import type { PublicPage } from "../types";
import { pageMessages } from "./page-messages";

export async function OfferFrame({ page, children }: { page: PublicPage | null; children: ReactNode }) {
  const locale = page?.locale ?? "ar";

  setRequestLocale(locale);

  return (
    <html lang={locale} dir={getDirection(locale)} data-scroll-behavior="smooth">
      <body>
        <NextIntlClientProvider locale={locale} messages={pageMessages(await getMessages({ locale }))}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
