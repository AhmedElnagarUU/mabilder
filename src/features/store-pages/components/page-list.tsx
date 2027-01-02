"use client";

import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { panel, primaryButton } from "@/features/shop/components/styles";
import { categoriesPath, productsPath, storePagesPath } from "@/features/shop/store-path";
import { useSave } from "@/features/shop/use-save";
import { Link } from "@/shared/i18n/navigation";
import { WarmLink } from "@/shared/i18n/warm-link";
import { Icon } from "@/shared/ui/icon";
import { SwitchMark } from "@/shared/ui/switch-mark";
import type { ListedPage } from "../types";

const fixedPages = [
  { key: "home", href: "/shop/customize" },
  { key: "products", href: productsPath },
  { key: "categories", href: categoriesPath },
] as const;

function PageName({ title, text }: { title: string; text: string }) {
  return (
    <>
      <Icon name="document" className="h-5 w-5 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-medium text-ink">
          <bdi>{title}</bdi>
        </span>
        <span className="block truncate text-[15px] text-muted">{text}</span>
      </span>
    </>
  );
}

const rowLink = "flex min-h-[4.75rem] min-w-0 flex-1 items-center gap-4 rounded-panel p-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/40";

function PageRow({ page, busy, onShow }: { page: ListedPage; busy: boolean; onShow: (shown: boolean) => void }) {
  const t = useTranslations("shop.storePages");

  return (
    <li className={`${panel} flex items-center p-0!`}>
      <WarmLink href={`${storePagesPath}/${encodeURIComponent(page.slug)}`} className={rowLink}>
        <PageName title={page.title} text={page.shown ? t(`about.${page.ready ?? "own"}`) : t("hiddenHint")} />
      </WarmLink>
      <button
        type="button"
        role="switch"
        aria-checked={page.shown}
        aria-label={t("showPage", { title: page.title })}
        disabled={busy}
        onClick={() => onShow(!page.shown)}
        className="grid min-h-12 shrink-0 place-items-center rounded-full px-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-50"
      >
        <SwitchMark on={page.shown} />
      </button>
    </li>
  );
}

// Every page of the store: those that are always there, the ready ones with words, and the seller's own.
export function PageList({ pages, categoryCount }: { pages: ListedPage[]; categoryCount: number }) {
  const t = useTranslations("shop.storePages");
  const { busy, error, send } = useSave();

  return (
    <div className="space-y-3">
      <Link href={`${storePagesPath}/new`} className={`${primaryButton} max-md:w-full`}>
        <Icon name="plus" className="h-5 w-5" />
        {t("add")}
      </Link>
      <ErrorMessage code={error} />
      <ul className="space-y-2">
        {fixedPages.map(({ key, href }) => (
          <li key={key} className={`${panel} p-0!`}>
            <WarmLink href={href} className={rowLink}>
              <PageName title={t(`fixed.${key}.title`)} text={t(`fixed.${key}.text`, { count: categoryCount })} />
              <span className="shrink-0 text-[15px] text-muted">{t("always")}</span>
            </WarmLink>
          </li>
        ))}
        {pages.map((page) => (
          <PageRow key={page.slug} page={page} busy={busy} onShow={(shown) => void send(`/api/store-pages/${encodeURIComponent(page.slug)}`, "PATCH", { shown })} />
        ))}
      </ul>
    </div>
  );
}
