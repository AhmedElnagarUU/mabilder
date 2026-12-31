"use client";

import { useTranslations } from "next-intl";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { SendFeedbackButton } from "@/features/feedback/components/send-feedback-button";
import { Link } from "@/shared/i18n/navigation";
import { secondaryButton } from "./styles";

export function AccountSection() {
  const t = useTranslations("shop.settings");
  const agents = useTranslations("agents.links");
  const marketing = useTranslations("shop.marketing");

  return (
    <section className="space-y-2 [&>button]:h-[52px] [&>button]:w-full [&>button]:text-base">
      <h2 className="text-lg font-medium text-ink">{t("account")}</h2>
      <Link href="/shop/marketing" className={`${secondaryButton} w-full`}>
        {marketing("pageTitle")}
      </Link>
      <Link href="/shop/agents" className={`${secondaryButton} w-full`}>
        {agents("account")}
      </Link>
      <Link href="/billing" className={`${secondaryButton} w-full`}>
        {t("plan")}
      </Link>
      <SendFeedbackButton />
      <SignOutButton className={`${secondaryButton} w-full`} />
    </section>
  );
}
