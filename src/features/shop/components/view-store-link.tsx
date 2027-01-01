import { useTranslations } from "next-intl";
import { storeState } from "@/features/stores/state";
import { storeUrl } from "@/features/stores/store-url";
import type { Store } from "@/features/stores/types";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";

// Only a store that customers can open has a page to view.
export function ViewStoreLink({ store }: { store: Store }) {
  const t = useTranslations("shop.home");

  if (storeState(store) !== "open") {
    return null;
  }

  return (
    <a href={storeUrl(store.slug)} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "sm", "shrink-0 max-md:h-11")}>
      <Icon name="external" className="h-3.5 w-3.5" />
      {t("viewStore")}
    </a>
  );
}
