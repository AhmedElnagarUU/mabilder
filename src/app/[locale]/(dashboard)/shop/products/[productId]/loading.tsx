import { useTranslations } from "next-intl";
import { LoadingPage, FormShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.form");

  return (
    <LoadingPage title={t("titleEdit")}>
      <FormShape />
    </LoadingPage>
  );
}
