import { getTranslations } from "next-intl/server";
import { LogoMark } from "@/shared/ui/logo-mark";
import { MainAction } from "./landing-account-actions";

export async function LandingCta() {
  const t = await getTranslations("landing.cta");

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-center border-t border-line px-4 py-16 text-center">
      <LogoMark className="h-14 w-14" />
      <h2 className="mt-5 text-3xl font-light text-balance sm:text-5xl">{t("title")}</h2>
      <p className="mt-3 mb-8 text-muted">{t("body")}</p>
      <MainAction />
    </section>
  );
}
