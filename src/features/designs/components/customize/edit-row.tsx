"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { Icon, type IconName } from "@/shared/ui/icon";

type Props = { picture: ReactNode; name: string; value: string; warn?: boolean } & ({ onOpen: () => void } | { href: string });

const rowClass = "flex min-h-[4.75rem] w-full items-center gap-3 rounded-2xl border border-line-soft p-2.5 pe-3.5 text-start outline-none transition hover:border-accent/50 focus-visible:ring-2 focus-visible:ring-accent/40";

export function IconPicture({ icon }: { icon: IconName }) {
  return (
    <span className="grid h-full w-full place-items-center rounded-xl bg-white/[0.07] text-soft">
      <Icon name={icon} className="h-5 w-5" />
    </span>
  );
}

// One thing that can be changed: what it is, how it is now, and the way into its settings.
export function EditRow({ picture, name, value, warn, ...target }: Props) {
  const t = useTranslations("shop.customize");
  const content = (
    <>
      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">{picture}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-snug break-words text-ink">{name}</span>
        <span dir="auto" className={`block truncate text-start text-[15px] ${warn ? "text-danger" : "text-muted"}`}>{value}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 text-base text-accent">
        <Icon name="pencil" className="h-4 w-4" />
        {t("edit")}
      </span>
    </>
  );

  return (
    <li>
      {"href" in target ? (
        <Link href={target.href} className={rowClass}>{content}</Link>
      ) : (
        <button type="button" onClick={target.onOpen} className={rowClass}>{content}</button>
      )}
    </li>
  );
}
