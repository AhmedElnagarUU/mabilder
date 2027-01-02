import { useTranslations } from "next-intl";
import { FormShape, LoadingPage } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop");

  return (
    <LoadingPage title={t("storePages.add")}>
      <FormShape wide />
    </LoadingPage>
  );
}
