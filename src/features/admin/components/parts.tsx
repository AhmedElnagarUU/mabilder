// Small pieces the admin lists share.
import type { ReactNode } from "react";
import { chipClass, shopInput } from "@/features/shop/components/styles";
import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { buttonClass } from "@/shared/ui/button";
import { Icon, type IconName } from "@/shared/ui/icon";
import type { StoreState } from "../../stores/state";
import type { UserPlan } from "../types";
import { formatDate, relativeTime } from "./format";

type Query = Record<string, string | undefined>;

function toHref(pathname: string, query: Query) {
  return {
    pathname,
    query: Object.fromEntries(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1]))),
  };
}

export type Chip = { label: string; query: Query; selected: boolean };

export function FilterChips({ pathname, label, chips }: { pathname: string; label: string; chips: Chip[] }) {
  return (
    <nav aria-label={label} className="mb-4 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.label}
          href={toHref(pathname, chip.query)}
          aria-current={chip.selected ? "page" : undefined}
          className={chipClass(chip.selected)}
        >
          {chip.label}
        </Link>
      ))}
    </nav>
  );
}

// A plain GET form: it works before the page's scripts load. `keep` holds the filters that stay.
export function SearchBox({ label, value, keep }: { label: string; value?: string; keep: Query }) {
  return (
    <form method="get" role="search" className="relative mb-3 max-w-xl">
      {Object.entries(keep).map(([name, kept]) => (kept ? <input key={name} type="hidden" name={name} value={kept} /> : null))}
      <input type="search" name="search" defaultValue={value ?? ""} placeholder={label} aria-label={label} className={`${shopInput} pe-14`} />
      <button
        type="submit"
        aria-label="Search"
        className="absolute end-0.5 top-0.5 grid h-11 w-11 place-items-center rounded-xl text-soft outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        <Icon name="search" className="h-5 w-5" />
      </button>
    </form>
  );
}

export function Pager({
  pathname,
  query,
  page,
  pageCount,
  children,
}: {
  pathname: string;
  query: Query;
  page: number;
  pageCount: number;
  children: ReactNode;
}) {
  const link = (target: number, label: string) => (
    <Link href={toHref(pathname, { ...query, page: String(target) })} className={buttonClass("secondary", "md")}>
      {label}
    </Link>
  );

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
      <span>
        {children}
        {pageCount > 1 ? ` · page ${page} of ${pageCount}` : ""}
      </span>
      <span className="flex gap-3">
        {page > 1 ? link(page - 1, "Previous") : null}
        {page < pageCount ? link(page + 1, "Next") : null}
      </span>
    </div>
  );
}

export function EmptyState({ icon, title, text }: { icon: IconName; title: string; text?: string }) {
  return (
    <div className="grid justify-items-center px-4 py-20 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <p className="mt-4 text-lg font-medium text-ink">{title}</p>
      {text ? <p className="mt-1 text-[15px] text-muted">{text}</p> : null}
    </div>
  );
}

export function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent/10 font-semibold text-accent">
      {(name.trim()[0] ?? "?").toUpperCase()}
    </span>
  );
}

const planBadges = {
  trial: { tone: "info", label: "Free trial" },
  active: { tone: "warn", label: "Pro" },
  expired: { tone: "danger", label: "Ended" },
} as const;

export function PlanBadge({ plan }: { plan: UserPlan }) {
  return <Badge tone={planBadges[plan.state].tone}>{planBadges[plan.state].label}</Badge>;
}

export function planUntil(plan: UserPlan): string {
  if (!plan.until || plan.state === "expired") {
    return "";
  }

  return plan.state === "trial" ? `Ends ${relativeTime(plan.until)}` : `Until ${formatDate(plan.until)}`;
}

const stateBadges = {
  open: { tone: "success", label: "Open" },
  not_open: { tone: "neutral", label: "Not open" },
  closed: { tone: "danger", label: "Closed by you" },
} as const;

export function StateBadge({ state }: { state: StoreState }) {
  return (
    <Badge tone={stateBadges[state].tone} className="shrink-0">
      {stateBadges[state].label}
    </Badge>
  );
}

// A logo can be transparent and dark, so it stands on a light plate.
export function StorePicture({ url, className = "h-13 w-13" }: { url: string; className?: string }) {
  const isPhoto = url.startsWith("/niches/");

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a logo is on the photo storage, already small
    <img
      src={url}
      alt=""
      className={`${className} shrink-0 rounded-xl ${isPhoto ? "object-cover" : "bg-[#f4f3ef] object-contain p-1"}`}
    />
  );
}

export function Stat({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="min-w-0 rounded-card border border-line bg-white/[0.02] p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-display text-[28px] leading-tight tracking-[-0.03em]">{value}</p>
      <p className="mt-1 text-[13px] text-muted">{note}</p>
    </div>
  );
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-[15px]">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-end break-words text-ink">{children}</dd>
    </div>
  );
}
