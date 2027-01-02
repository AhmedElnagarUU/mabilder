import { useTranslations } from "next-intl";
import { LoadingPage, RowsShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("billing");

  return (
    <LoadingPage title={t("title")} subtitle={t("subtitle")}>
      <RowsShape />
    </LoadingPage>
  );
}
