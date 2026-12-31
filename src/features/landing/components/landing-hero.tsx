import { getTranslations } from "next-intl/server";
import { MainAction } from "./landing-account-actions";
import { PhonePreviews } from "./phone-previews";

export async function LandingHero() {
  const t = await getTranslations("landing.hero");

  return (
    <section className="mx-auto w-full max-w-5xl px-4 pt-8 pb-16 text-center sm:pt-16">
      <h1 className="mx-auto max-w-3xl animate-hero-in text-4xl leading-tight font-light tracking-tight text-balance motion-reduce:animate-none sm:text-6xl rtl:leading-snug rtl:tracking-normal">
        {t("title")}
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-base text-muted sm:text-lg">{t("body")}</p>
      <div className="mt-8">
        <MainAction />
      </div>
      <p className="mt-3 text-sm text-muted">{t("note")}</p>
      <div className="mt-12 sm:mt-20">
        <PhonePreviews />
      </div>
    </section>
  );
}
