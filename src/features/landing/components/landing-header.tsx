import { getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/shared/i18n/locale-switcher";
import { Logo } from "@/shared/ui/logo";
import { HeaderActions } from "./landing-account-actions";

export async function LandingHeader() {
  const t = await getTranslations("landing.nav");

  return (
    <header>
      <nav
        aria-label={t("main")}
        className="mx-auto flex h-[72px] w-full max-w-5xl items-center justify-between gap-2 px-4"
      >
        <span className="flex [&>a]:min-h-11">
          <Logo />
        </span>
        <div className="flex items-center gap-1 sm:gap-2">
          <LocaleSwitcher className="min-h-11 min-w-11 cursor-pointer px-1 text-xs text-muted transition-colors hover:text-ink sm:px-3" />
          <HeaderActions />
        </div>
      </nav>
    </header>
  );
}
