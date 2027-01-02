"use client";

import { useTranslations } from "next-intl";
import type { StoreCategory, StoreStyle } from "@/features/stores/types";
import { Icon } from "@/shared/ui/icon";
import type { SettingsDraft } from "../settings-draft";
import { FormField } from "./form-field";
import { LookInUse } from "./look-in-use";
import { LookTextFields } from "./look-texts";
import { chipClass } from "./styles";

const accents = ["#b4532a", "#c2185b", "#6d28d9", "#1d4ed8", "#0f766e", "#b8860b"] as const;

export type SectionProps = {
  draft: SettingsDraft;
  set: <Key extends keyof SettingsDraft>(key: Key, value: SettingsDraft[Key]) => void;
  fieldError: (field: keyof SettingsDraft) => string | undefined;
};

function AccentPicker({ draft, set, fieldError }: SectionProps) {
  const t = useTranslations("shop.settings");

  return (
    <FormField group label={t("accent")} error={fieldError("accent")}>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={draft.accent === null} onClick={() => set("accent", null)} className={chipClass(draft.accent === null)}>
          {t("noAccent")}
        </button>
        {accents.map((accent, index) => (
          <button
            key={accent}
            type="button"
            aria-pressed={draft.accent === accent}
            aria-label={t(`accents.${index}`)}
            onClick={() => set("accent", accent)}
            style={{ backgroundColor: accent }}
            className={`grid h-11 w-11 place-items-center rounded-full border-2 text-white ${
              draft.accent === accent ? "border-white" : "border-transparent"
            }`}
          >
            {draft.accent === accent ? <Icon name="check" className="h-5 w-5" /> : null}
          </button>
        ))}
      </div>
    </FormField>
  );
}

export function LookSettings({ style, category, designName, ...props }: SectionProps & { style: StoreStyle; category: StoreCategory; designName: string | null }) {
  const { draft, set, fieldError } = props;

  return (
    <>
      <LookInUse style={style} designName={designName} />
      {designName ? null : <AccentPicker {...props} />}
      <LookTextFields values={draft} category={category} set={set} fieldError={fieldError} />
    </>
  );
}
