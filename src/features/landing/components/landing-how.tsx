import { getTranslations } from "next-intl/server";

const steps = ["name", "look", "share"] as const;

export async function LandingHow() {
  const t = await getTranslations("landing.how");

  return (
    <section className="mx-auto w-full max-w-5xl border-t border-line px-4 py-14">
      <h2 className="text-3xl font-light">{t("title")}</h2>
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step} className="rounded-card border border-line bg-panel p-5">
            <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-accent-soft text-accent">
              {index + 1}
            </span>
            <h3 className="mt-4 text-lg">{t(`steps.${step}.title`)}</h3>
            <p className="mt-1 text-sm text-muted">{t(`steps.${step}.body`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
