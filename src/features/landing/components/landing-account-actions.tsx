"use client";

import { useTranslations } from "next-intl";
import { authClient } from "@/features/auth/auth-client";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";

// The page is static, so the signed-in state is only known in the browser.
export function HeaderActions() {
  const t = useTranslations("landing.nav");
  const { data: session } = authClient.useSession();

  if (session) {
    return (
      <Link href="/shop" className={buttonClass("primary", "md")}>
        {t("myStore")}
      </Link>
    );
  }

  return (
    <>
      <Link href="/sign-in" className={buttonClass("ghost", "md", "min-w-11 !px-2 sm:!px-4")}>
        {t("signIn")}
      </Link>
      <Link href="/sign-up" className={buttonClass("primary", "md", "!px-3.5 sm:!px-5")}>
        {t("start")}
      </Link>
    </>
  );
}

export function MainAction() {
  const t = useTranslations("landing.hero");
  const { data: session } = authClient.useSession();

  return (
    <Link
      href={session ? "/shop" : "/sign-up"}
      className={buttonClass("accent", "lg", "w-full sm:w-auto sm:min-w-64")}
    >
      {session ? t("goToStore") : t("cta")}
    </Link>
  );
}
