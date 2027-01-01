// The words a landing page needs, in the page's own language. A page can be shown inside the dashboard, whose language
// may be another one, so LandingPageView always stands inside:
// <NextIntlClientProvider locale={page.locale} messages={pageMessages(await getMessages({ locale: page.locale }))}>
import type { Messages } from "next-intl";

export function pageMessages({ offer, storefront }: Messages) {
  const { checkout, product, cart, info, governorates } = storefront;
  return { offer, storefront: { checkout, product, cart, info, governorates } };
}

export type PageMessages = ReturnType<typeof pageMessages>;
