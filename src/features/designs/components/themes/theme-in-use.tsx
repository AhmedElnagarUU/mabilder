"use client";

import { useTranslations } from "next-intl";
import { secondaryButton } from "@/features/shop/components/styles";
import type { Store } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { useWide } from "../customize/use-wide";
import { COMPUTER_PICTURE, PHONE_PICTURE, ThemePicture } from "./theme-picture";

export function ThemeInUse({ style, designName }: { style: Store["style"]; designName: string | null }) {
  const t = useTranslations("shop.themes");
  const styles = useTranslations("shop.styles");
  const wide = useWide();

  return (
    <section className="flex items-center gap-5 rounded-panel border border-accent/40 bg-accent/[0.05] p-4 lg:p-6">
      <div className="w-24 shrink-0 lg:w-72">
        <ThemePicture key={`${wide}`} choice="now" size={wide ? COMPUTER_PICTURE : PHONE_PICTURE} />
      </div>
      <div className="min-w-0 flex-1 lg:flex lg:items-center lg:justify-between lg:gap-6">
        <div className="min-w-0">
          <p className="inline-block rounded-full bg-accent/15 px-3 py-1 text-[14px] text-accent">{t("inUse")}</p>
          <h2 className="mt-3 text-lg font-medium break-words text-ink">
            <bdi>{designName ?? styles(`${style}.name`)}</bdi>
          </h2>
          <p className="mt-1 text-[15px] text-muted">{designName === null ? styles(`${style}.description`) : t("ownDesign")}</p>
        </div>
        <Link href="/shop/customize" className={`${secondaryButton} mt-3 w-full shrink-0 lg:mt-0 lg:w-auto`}>
          {t("customize")}
        </Link>
      </div>
    </section>
  );
}
