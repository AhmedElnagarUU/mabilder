import { useTranslations } from "next-intl";
import { SendFeedbackButton } from "@/features/feedback/components/send-feedback-button";

// Shown while BOCHKE keeps the store closed. The seller cannot publish then.
export function ClosedNotice({ reason }: { reason: string }) {
  const t = useTranslations("shop.closed");

  return (
    <section className="space-y-3 rounded-panel border border-danger/25 bg-danger-soft p-5">
      <h2 className="text-xl font-medium text-ink">{t("title")}</h2>
      <p className="text-[15px] text-soft">{t("body")}</p>
      <p className="text-base break-words whitespace-pre-line text-ink">
        <span className="block text-[15px] text-muted">{t("reason")}</span>
        <bdi>{reason}</bdi>
      </p>
      <div className="space-y-2 [&>button]:h-11 [&>button]:text-[15px]">
        <p className="text-[15px] text-soft">{t("help")}</p>
        <SendFeedbackButton />
      </div>
    </section>
  );
}
