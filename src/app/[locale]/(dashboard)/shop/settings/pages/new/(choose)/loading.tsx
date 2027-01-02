import { useTranslations } from "next-intl";
import { LoadingPage, ProductsShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop");

  return (
    <LoadingPage title={t("storePages.add")} subtitle={t("storePages.chooseText")}>
      <ProductsShape />
    </LoadingPage>
  );
}
