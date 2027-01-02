import { useTranslations } from "next-intl";
import { LoadingPage, FormShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.pages");

  return (
    <LoadingPage title={t("editTitle")}>
      <FormShape />
    </LoadingPage>
  );
}
