import { getTranslations } from "next-intl/server";
import type { PublicStore } from "../../stores/types";

export async function Footer({ store }: { store: PublicStore }) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.footer" });

  return (
    <footer className="s-footer">
      <p className="font-display text-2xl">{store.name}</p>
      <p className="text-sm text-muted">{t("madeWith")}</p>
    </footer>
  );
}
