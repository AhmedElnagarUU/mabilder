import { useTranslations } from "next-intl";
import { LoadingPage, RowsShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.designs");

  return (
    <LoadingPage title={t("pageTitle")} subtitle={t("subtitle")}>
      <RowsShape />
    </LoadingPage>
  );
}
