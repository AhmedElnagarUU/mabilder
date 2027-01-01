"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { primaryButton, secondaryButton } from "@/features/shop/components/styles";
import { Link } from "@/shared/i18n/navigation";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import type { LandingPage } from "../types";
import type { StoreProducts } from "./product-choice";
import { ProductPicker } from "./product-picker";

type Asking = "link" | "unlink" | null;

// A linked page takes its product, price and order settings from the store.
export function LinkGroup({
  page, store, busy, onLink,
}: {
  page: LandingPage;
  store: StoreProducts;
  busy: boolean;
  onLink: (productId: string | null) => Promise<void>;
}) {
  const t = useTranslations("shop.pages.link");
  const common = useTranslations("shop.common");
  const [chosen, setChosen] = useState<string | null>(null);
  const [asking, setAsking] = useState<Asking>(null);

  async function confirm(): Promise<void> {
    await onLink(asking === "link" ? chosen : null);
    setAsking(null);
    setChosen(null);
  }

  if (!store) {
    return (
      <>
        <p className="text-[15px] text-muted">{t("noStore")}</p>
        <Link href="/shop/new" className={`${secondaryButton} w-full`}>
          {t("createStore")}
        </Link>
      </>
    );
  }

  return (
    <>
      <p className="text-[15px] text-muted">{t(page.linked ? "linkedNow" : "notLinked")}</p>
      {store.products.length > 0 ? (
        <>
          <ProductPicker store={store} selected={chosen ?? page.productId} onSelect={(product) => setChosen(product.id)} />
          <button type="button" disabled={busy || !chosen || chosen === page.productId} onClick={() => setAsking("link")} className={`${primaryButton} w-full`}>
            {t(page.linked ? "change" : "link")}
          </button>
        </>
      ) : (
        <Link href="/shop/products/new" className={`${secondaryButton} w-full`}>
          {t("addProduct")}
        </Link>
      )}
      {page.linked ? (
        <button type="button" disabled={busy} onClick={() => setAsking("unlink")} className={`${secondaryButton} w-full`}>
          {t("unlink")}
        </button>
      ) : null}
      {asking ? (
        <ConfirmDialog
          busy={busy}
          title={t(`ask.${asking}.title`)}
          description={t(`ask.${asking}.body`)}
          confirmLabel={t(asking === "link" && page.linked ? "change" : asking)}
          cancelLabel={common("cancel")}
          onCancel={() => setAsking(null)}
          onConfirm={() => void confirm()}
        />
      ) : null}
    </>
  );
}
