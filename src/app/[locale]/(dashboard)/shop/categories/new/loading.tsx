import { useTranslations } from "next-intl";
import { FormShape, LoadingPage } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.categoriesPage");

  return (
    <LoadingPage title={t("add")}>
      <FormShape wide />
    </LoadingPage>
  );
}
