import { useTranslations } from "next-intl";
import Link from "next/link";
import { Fragment } from "react";
import type { PublicStore } from "../../stores/types";
import { pageHref } from "../links";

export type Crumb = { label: string; path: string };

// Where the visitor is: Home / Bags / Leather bag. Only the pages above this one are links.
export function Crumbs({ store, base, above = [], current }: { store: PublicStore; base?: string; above?: Crumb[]; current: string }) {
  const t = useTranslations("storefront.nav");

  return (
    <nav aria-label={t("path")} className="s-crumbs">
      {[{ label: t("home"), path: "" }, ...above].map(({ label, path }) => (
        <Fragment key={path}>
          <Link href={pageHref(store.slug, base, path)}>{label}</Link>
          <span aria-hidden>/</span>
        </Fragment>
      ))}
      <span aria-current="page">{current}</span>
    </nav>
  );
}
