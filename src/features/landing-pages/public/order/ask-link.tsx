import { useTranslations } from "next-intl";
import { WhatsappIcon } from "../../../storefront/components/icons";
import { whatsappUrl } from "../../../storefront/links";
import type { PublicPage } from "../../types";

export function canAsk(page: PublicPage): boolean {
  return page.showWhatsapp && page.whatsapp !== "";
}

export function AskLink({ page, short = false }: { page: PublicPage; short?: boolean }) {
  const t = useTranslations("offer");

  return (
    <a
      href={whatsappUrl(page.whatsapp, t("askMessage", { name: page.product.name }))}
      target="_blank"
      rel="noopener noreferrer"
      className={short ? "lp-ask lp-ask-short" : "lp-ask"}
      aria-label={short ? t("ask") : undefined}
    >
      <WhatsappIcon className="lp-whatsapp" />
      {short ? null : t("ask")}
    </a>
  );
}
