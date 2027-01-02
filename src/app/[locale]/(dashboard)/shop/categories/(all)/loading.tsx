import { useTranslations } from "next-intl";
import { LoadingPage, ProductsShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop");

  return (
    <LoadingPage title={t("nav.categories")} subtitle={t("categoriesPage.subtitle")}>
      <ProductsShape tabs />
    </LoadingPage>
  );
}
