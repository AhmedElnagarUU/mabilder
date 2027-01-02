import { useTranslations } from "next-intl";
import { LoadingPage, StoreShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.settings");

  return (
    <LoadingPage title={t("title")}>
      <StoreShape />
    </LoadingPage>
  );
}
