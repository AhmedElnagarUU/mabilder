import { useTranslations } from "next-intl";
import type { PublicPage } from "../../types";

// A page that is not linked to a store says nothing about one.
export function PageHeader({ store }: { store: PublicPage["store"] }) {
  if (!store) {
    return null;
  }

  return (
    <header className="lp-header">
      <a href={store.url}>
        {store.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={store.logoUrl} alt={store.name} />
        ) : (
          store.name
        )}
      </a>
    </header>
  );
}

export function PageFooter({ store }: { store: PublicPage["store"] }) {
  const t = useTranslations("offer");

  return store ? (
    <footer className="lp-footer">
      <a href={store.url}>{t("visitStore", { name: store.name })}</a>
    </footer>
  ) : null;
}
