import { useTranslations } from "next-intl";
import { LoadingPage, HomeShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.home");

  return (
    <LoadingPage subtitle={t("subtitle")}>
      <HomeShape />
    </LoadingPage>
  );
}
