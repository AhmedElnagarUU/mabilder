import { useTranslations } from "next-intl";
import { LoadingPage, AgentShape } from "@/features/shop/components/loading-shapes";

export default function Loading() {
  const t = useTranslations("agents.list");

  return (
    <LoadingPage title={t("title")} subtitle={t("subtitle")}>
      <AgentShape />
    </LoadingPage>
  );
}
