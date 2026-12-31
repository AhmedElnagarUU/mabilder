import { getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/shared/i18n/locale-switcher";
import { Logo } from "@/shared/ui/logo";

export async function LandingFooter() {
  const t = await getTranslations("landing.footer");

  return (
    <footer className="mx-auto flex w-full max-w-5xl flex-col items-start gap-3 border-t border-line px-4 py-8">
      <span className="flex [&>a]:min-h-11">
        <Logo />
      </span>
      <p className="text-sm text-muted">{t("tagline")}</p>
      <div className="flex w-full items-center justify-between gap-4 text-xs text-muted">
        <span>{t("copyright")}</span>
        <LocaleSwitcher className="min-h-11 min-w-11 cursor-pointer transition-colors hover:text-ink" />
      </div>
    </footer>
  );
}
