"use client";

// The store inside the Customize page. It is drawn in the browser from the same parts as the real store, so a change
// shows at once and nothing is asked from the server.
import { NextIntlClientProvider, type Messages } from "next-intl";
import { useState } from "react";
import type { PublicProduct } from "@/features/products/types";
import { Footer } from "@/features/storefront/components/footer";
import { StoreHeader } from "@/features/storefront/components/header";
import { HomeView } from "@/features/storefront/components/views/home-view";
import { storeFrame } from "@/features/storefront/styles/design-theme";
import type { PublicStore } from "@/features/stores/types";
import { getDirection } from "@/shared/i18n/direction";
import { livePreviewPath } from "../preview-message";
import type { OwnContent } from "../types";
import { PreviewSync } from "./preview-sync";

// Links are never followed here. After a # they do not make the browser load the other pages either.
const base = `${livePreviewPath}#`;

export function LiveStore({ store, products, messages }: { store: PublicStore; products: PublicProduct[]; messages: Pick<Messages, "storefront"> }) {
  const [content, setContent] = useState<OwnContent | null>(null);
  const shown = { ...store, ...content };
  const frame = storeFrame(shown);

  return (
    <html lang={store.locale} dir={getDirection(store.locale)} data-scroll-behavior="smooth" className={frame.className}>
      <body {...frame.body} lang={store.locale}>
        <NextIntlClientProvider locale={store.locale} messages={messages}>
          <PreviewSync content={content} onContent={setContent} />
          <StoreHeader store={shown} products={products} base={base} />
          <main>
            <HomeView store={shown} products={products} base={base} />
          </main>
          <Footer store={shown} products={products} base={base} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
