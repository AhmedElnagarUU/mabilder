import { useTranslations } from "next-intl";
import { LoadingPage, OrdersShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.orders");

  return (
    <LoadingPage title={t("title")}>
      <OrdersShape />
    </LoadingPage>
  );
}
