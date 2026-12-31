import { useTranslations } from "next-intl";

export function LoadFailed() {
  const t = useTranslations("shop.common");

  return (
    <div role="alert" className="rounded-panel border border-danger/20 bg-danger-soft px-4 py-3 text-[15px] text-danger">
      {t("loadFailed")}
    </div>
  );
}
