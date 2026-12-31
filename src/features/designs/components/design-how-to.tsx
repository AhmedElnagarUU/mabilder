import { useTranslations } from "next-intl";
import { panel, primaryButton, secondaryButton } from "@/features/shop/components/styles";
import { Link } from "@/shared/i18n/navigation";

// How a design is made: by talking to a connected AI agent, or by hand.
export function DesignHowTo({ empty }: { empty: boolean }) {
  const t = useTranslations("shop.designs");

  return (
    <section className={`${panel} space-y-3`}>
      <h2 className="text-lg font-medium text-ink">{empty ? t("emptyTitle") : t("moreTitle")}</h2>
      <p className="text-[15px] text-soft">{t("how")}</p>
      <p className="text-[15px] text-ink">{t("example")}</p>
      <Link href="/shop/agents" className={`${primaryButton} w-full sm:w-auto`}>
        {t("connect")}
      </Link>
      <p className="text-[15px] text-soft">{t("byHand")}</p>
      <Link href="/shop/customize" className={`${secondaryButton} w-full sm:w-auto`}>
        {t("customize")}
      </Link>
    </section>
  );
}
