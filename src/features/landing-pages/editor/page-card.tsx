"use client";

import { useTranslations } from "next-intl";
import { LocalTime } from "@/features/shop/components/local-time";
import { panel } from "@/features/shop/components/styles";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import type { LandingPage, MissingPart } from "../types";
import { MissingList } from "./missing-list";
import { PageError } from "./page-error";
import type { PageErrorCode } from "./page-request";
import { OpenPageLink, PageBadges } from "./page-status";
import { ShareButtons, smallButton } from "./share-buttons";

export type CardProblem = { code: PageErrorCode; missing: MissingPart[] };

export function PageCard({
  page, busy, problem, onPublish, onDelete,
}: {
  page: LandingPage;
  busy: boolean;
  problem: CardProblem | null;
  onPublish: (published: boolean) => void;
  onDelete: () => void;
}) {
  const t = useTranslations("shop.pages");
  const photo = page.product.photos[0];

  return (
    <li className={`${panel} space-y-4`}>
      <div className="flex items-center gap-3">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
        ) : (
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-muted">
            <Icon name="image" className="h-6 w-6" />
          </span>
        )}
        <div className="min-w-0 flex-1 space-y-1.5">
          <h2 dir="auto" className="text-base font-medium break-words text-ink">
            {page.name}
          </h2>
          <p className="flex flex-wrap gap-2">
            <PageBadges page={page} />
          </p>
          <p className="text-[15px] text-muted">
            {t("updated")} <LocalTime value={page.updatedAt} />
          </p>
        </div>
      </div>

      {problem?.code === "not_ready" ? <MissingList missing={problem.missing} /> : <PageError code={problem?.code ?? null} />}

      <div className="flex flex-wrap gap-2">
        <Link href={`/shop/pages/${page.id}`} className={buttonClass("accent", "md", "px-5! text-[15px]!")}>
          {t("edit")}
        </Link>
        <OpenPageLink page={page} />
        {page.published ? <ShareButtons url={page.url} name={page.product.name || page.name} /> : null}
        <button type="button" disabled={busy} onClick={() => onPublish(!page.published)} className={smallButton}>
          <Icon name={page.published ? "eye-off" : "globe"} className="h-4 w-4" />
          {t(page.published ? "hide" : "publish")}
        </button>
        <button type="button" disabled={busy} onClick={onDelete} className={buttonClass("danger", "md", "px-4! text-[15px]!")}>
          <Icon name="trash" className="h-4 w-4" />
          {t("delete")}
        </button>
      </div>
    </li>
  );
}
