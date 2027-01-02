"use client";

// The store inside the Customize page. It is drawn in the browser from the same parts as the real store, so a change
// shows at once and nothing is asked from the server.
import { NextIntlClientProvider, type Messages } from "next-intl";
import { useEffect, useState } from "react";
import type { PublicProduct } from "@/features/products/types";
import { Footer } from "@/features/storefront/components/footer";
import { StoreHeader } from "@/features/storefront/components/header";
import { HomeView } from "@/features/storefront/components/views/home-view";
import { PageView } from "@/features/storefront/components/views/page-view";
import { storeFrame } from "@/features/storefront/styles/design-theme";
import type { PublicStore } from "@/features/stores/types";
import { getDirection } from "@/shared/i18n/direction";
import { isPagePreviewMessage, livePreviewPath, type PagePreviewMessage } from "@/features/store-pages/live-preview";
import type { OwnContent } from "../types";
import { PreviewSync } from "./preview-sync";

// Links are never followed here. After a # they do not make the browser load the other pages either.
const base = `${livePreviewPath}#`;

// What the page editor sends, or null on the Customize page.
function usePageDraft(): PagePreviewMessage | null {
  const [draft, setDraft] = useState<PagePreviewMessage | null>(null);

  useEffect(() => {
    function onMessage(event: MessageEvent): void {
      if (event.origin === window.location.origin && isPagePreviewMessage(event.data)) {
        setDraft(event.data);
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return draft;
}

export function LiveStore({ store, products, messages }: { store: PublicStore; products: PublicProduct[]; messages: Pick<Messages, "storefront"> }) {
  const [content, setContent] = useState<OwnContent | null>(null);
  const draft = usePageDraft();
  const own = { ...store, ...content };
  const shown = draft?.contact ? { ...own, ending: { ...own.ending, footer: { ...own.ending.footer, ...draft.contact } } } : own;
  const frame = storeFrame(shown);

  return (
    <html lang={store.locale} dir={getDirection(store.locale)} data-scroll-behavior="smooth" className={frame.className}>
      <body {...frame.body} lang={store.locale}>
        <NextIntlClientProvider locale={store.locale} messages={messages}>
          <PreviewSync content={content} onContent={setContent} />
          <StoreHeader store={shown} base={base} />
          <main>
            {draft ? <PageView store={shown} page={draft.page} base={base} /> : <HomeView store={shown} products={products} base={base} />}
          </main>
          <Footer store={shown} base={base} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
