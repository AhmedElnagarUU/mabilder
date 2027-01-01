import { useTranslations } from "next-intl";
import type { StoreStyle } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { Icon } from "@/shared/ui/icon";
import { themesPath } from "../store-path";
import { panel, primaryButton, secondaryButton } from "./styles";

// The look the store has now. It is changed on its own pages.
export function LookInUse({ style, designName }: { style: StoreStyle; designName: string | null }) {
  const t = useTranslations("shop.settings");
  const themes = useTranslations("shop.themes");
  const designs = useTranslations("shop.designs");
  const styles = useTranslations("shop.styles");

  return (
    <div className={`${panel} space-y-4`}>
      <div>
        <p className="text-[14px] text-muted">{themes("inUse")}</p>
        <p className="text-base font-medium break-words text-ink">
          <bdi>{designName ?? styles(`${style}.name`)}</bdi>
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Link href={themesPath} className={`${primaryButton} w-full gap-2`}>
          <Icon name="grid" className="h-4 w-4" />
          {t("changeTheme")}
        </Link>
        <Link href="/shop/customize" className={`${secondaryButton} w-full gap-2`}>
          <Icon name="brush" className="h-4 w-4" />
          {designs("customize")}
        </Link>
      </div>
    </div>
  );
}
