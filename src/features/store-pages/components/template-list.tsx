import { useTranslations } from "next-intl";
import { panel } from "@/features/shop/components/styles";
import { storePagesPath } from "@/features/shop/store-path";
import { WarmLink } from "@/shared/i18n/warm-link";
import { Icon } from "@/shared/ui/icon";
import { pageTemplates } from "../names";

// What a new page can start from.
export function TemplateList() {
  const t = useTranslations("shop.storePages.templates");

  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {pageTemplates.map((name) => (
        <li key={name}>
          <WarmLink href={`${storePagesPath}/new/${name}`} className={`${panel} flex h-full items-center gap-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/40`}>
            <Icon name={name === "empty" ? "plus" : "document"} className="h-5 w-5 shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium text-ink">{t(`${name}.title`)}</span>
              <span className="block text-[15px] text-muted">{t(`${name}.text`)}</span>
            </span>
          </WarmLink>
        </li>
      ))}
    </ul>
  );
}
