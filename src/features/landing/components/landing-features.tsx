import { getTranslations } from "next-intl/server";
import { Icon, type IconName } from "@/shared/ui/icon";

const features: { key: "orders" | "cod" | "whatsapp" | "languages" | "phone"; icon: IconName }[] = [
  { key: "orders", icon: "receipt" },
  { key: "cod", icon: "truck" },
  { key: "whatsapp", icon: "whatsapp" },
  { key: "languages", icon: "globe" },
  { key: "phone", icon: "phone" },
];

export async function LandingFeatures() {
  const t = await getTranslations("landing.features");

  return (
    <section className="mx-auto w-full max-w-5xl border-t border-line px-4 py-14">
      <h2 className="text-3xl font-light">{t("title")}</h2>
      <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ key, icon }) => (
          <li key={key} className="flex gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
              <Icon name={icon} className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-lg">{t(`items.${key}.title`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`items.${key}.body`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
