"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { LogoMark } from "./logo-mark";

export function Logo({
  href = "/",
  showName = true,
}: {
  href?: string | null;
  showName?: boolean;
}) {
  const t = useTranslations("common");

  const content = (
    <>
      <LogoMark />
      {showName ? (
        <span className="font-display text-[17px] font-semibold tracking-[0.08em] text-ink">
          {t("appName")}
        </span>
      ) : null}
    </>
  );

  // Pass href={null} when the logo sits inside another link.
  if (href === null) {
    return <span className="inline-flex items-center gap-2.5">{content}</span>;
  }

  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
    >
      {content}
    </Link>
  );
}
