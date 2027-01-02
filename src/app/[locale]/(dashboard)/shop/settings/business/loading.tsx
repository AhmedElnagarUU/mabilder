import { useTranslations } from "next-intl";
import { LoadingPage, PicturesShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("shop.business");

  return (
    <LoadingPage title={t("title")} subtitle={t("question")}>
      <PicturesShape />
    </LoadingPage>
  );
}
