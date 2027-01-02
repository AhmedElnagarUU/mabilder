import { useTranslations } from "next-intl";
import { LoadingPage, ProductsShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.products");

  return (
    <LoadingPage title={t("title")}>
      <ProductsShape tabs />
    </LoadingPage>
  );
}
