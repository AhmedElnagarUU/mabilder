import { useTranslations } from "next-intl";
import { LoadingPage, ThemesShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.themes");

  return (
    <LoadingPage title={t("pageTitle")} subtitle={t("subtitle")}>
      <ThemesShape />
    </LoadingPage>
  );
}
