import { useTranslations } from "next-intl";
import { LoadingPage, FormShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.nav");

  return (
    <LoadingPage title={t("shipping")}>
      <FormShape />
    </LoadingPage>
  );
}
