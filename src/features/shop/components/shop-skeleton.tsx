import { useTranslations } from "next-intl";

export function ShopSkeleton() {
  const t = useTranslations("shop.common");

  return (
    <div role="status" aria-label={t("loading")} className="mx-auto max-w-2xl animate-pulse space-y-3 px-4 py-20">
      <div className="h-8 w-40 rounded-lg bg-white/[0.06]" />
      <div className="h-32 rounded-panel bg-white/[0.05]" />
      <div className="h-20 rounded-panel bg-white/[0.04]" />
      <div className="h-20 rounded-panel bg-white/[0.04]" />
    </div>
  );
}
