"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { nicheThumb } from "@/features/stores/niches";
import type { StoreCategory } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import { Icon, type IconName } from "@/shared/ui/icon";
import { storePath, themesPath } from "../store-path";
import { useStoreSave } from "../use-store-save";
import { CategoryPicker } from "./category-picker";
import { ErrorMessage } from "./error-message";
import { SaveBar } from "./save-bar";
import { ShopPage } from "./shop-page";
import { panel, primaryButton, quietButton, secondaryButton } from "./styles";

function Facts({ title, icon, children }: { title: string; icon: IconName; children: string[] }) {
  return (
    <section className={panel}>
      <h3 className="text-base font-medium text-ink">{title}</h3>
      <ul className="mt-3 space-y-3">
        {children.map((fact) => (
          <li key={fact} className="flex gap-3 text-base text-soft">
            <Icon name={icon} className={`mt-1 h-4 w-4 shrink-0 ${icon === "check" ? "text-ok" : "text-accent rtl:rotate-180"}`} />
            {fact}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Picture({ category }: { category: StoreCategory }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={nicheThumb(category)} alt="" width={200} height={200} className="h-24 w-32 rounded-2xl object-cover" />;
}

function Confirm({ from, to, children }: { from: StoreCategory; to: StoreCategory; children: ReactNode }) {
  const t = useTranslations("shop.business");
  const names = useTranslations("shop.categories");
  const name = names(to);

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex items-center justify-center gap-4">
        <Picture category={from} />
        <Icon name="arrow" className="h-6 w-6 text-accent rtl:rotate-180" />
        <Picture category={to} />
      </div>
      <h2 className="text-center text-xl font-medium text-ink">{t("fromTo", { from: names(from), to: name })}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Facts title={t("changes")} icon="arrow">
          {[t("changeThemes", { to: name }), t("changeReady")]}
        </Facts>
        <Facts title={t("stays")} icon="check">
          {[t("stayProducts"), t("stayName"), t("stayOwn"), t("stayTheme")]}
        </Facts>
      </div>
      {children}
    </div>
  );
}

// First the choice, then what it does to the store. Nothing is saved before the second step.
export function BusinessForm({ category }: { category: StoreCategory }) {
  const t = useTranslations("shop.business");
  const common = useTranslations("shop");
  const router = useRouter();
  const { busy, error, save } = useStoreSave();
  // Kept as it was: a save reads the page again before the next one opens.
  const [from] = useState(category);
  const [chosen, setChosen] = useState(category);
  const [confirming, setConfirming] = useState(false);

  function goTo(step: "choose" | "confirm"): void {
    setConfirming(step === "confirm");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  async function change(nextPath: string): Promise<void> {
    if (await save({ category: chosen })) {
      router.push(nextPath);
    }
  }

  if (confirming) {
    return (
      <ShopPage title={t("confirmTitle")}>
        <Confirm from={from} to={chosen}>
          <ErrorMessage code={error} />
          <button type="button" disabled={busy} onClick={() => void change(themesPath)} className={`${primaryButton} w-full whitespace-normal!`}>
            {busy ? common("common.saving") : t("changeAndSee", { to: common(`categories.${chosen}`) })}
          </button>
          <button type="button" disabled={busy} onClick={() => void change(storePath)} className={`${secondaryButton} w-full`}>
            {t("changeOnly")}
          </button>
          <button type="button" disabled={busy} onClick={() => goTo("choose")} className={`${quietButton} w-full`}>
            {common("common.back")}
          </button>
          <p className="text-center text-[15px] text-muted">{t("back")}</p>
        </Confirm>
      </ShopPage>
    );
  }

  return (
    <ShopPage title={t("title")} subtitle={t("question")}>
      <div className="space-y-4">
        <CategoryPicker value={chosen} current={from} onChange={setChosen} />
        <SaveBar>
          <button type="button" disabled={chosen === from} onClick={() => goTo("confirm")} className={`${primaryButton} w-full`}>
            {t("next")}
          </button>
        </SaveBar>
      </div>
    </ShopPage>
  );
}
