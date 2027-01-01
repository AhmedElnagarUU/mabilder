"use client";

import { useTranslations } from "next-intl";
import type { Showcase } from "@/features/products/service";
import { Icon } from "@/shared/ui/icon";
import type { SettingsDraft } from "../settings-draft";
import { DesignInUse, DesignsLink } from "./design-in-use";
import { FormField } from "./form-field";
import { LookTextFields } from "./look-texts";
import { chipClass } from "./styles";
import { StoreStylePicker } from "./style-picker";

const accents = ["#b4532a", "#c2185b", "#6d28d9", "#1d4ed8", "#0f766e", "#b8860b"] as const;

export type SectionProps = {
  draft: SettingsDraft;
  set: <Key extends keyof SettingsDraft>(key: Key, value: SettingsDraft[Key]) => void;
  fieldError: (field: keyof SettingsDraft) => string | undefined;
};

type DesignProps = { showcase: Showcase; designName: string | null; busy: boolean; onLeaveDesign: () => Promise<void> };

function ReadyStylePickers({ draft, set, fieldError, showcase }: SectionProps & Pick<DesignProps, "showcase">) {
  const t = useTranslations("shop.settings");

  return (
    <>
      <FormField group label={t("style")}>
        <StoreStylePicker value={draft.style} category={draft.category} coverUrl={draft.coverUrl} showcase={showcase} onChange={(style) => set("style", style)} />
      </FormField>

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
    </>
  );
}

export function LookSettings({ designName, busy, onLeaveDesign, showcase, ...props }: SectionProps & DesignProps) {
  const { draft, set, fieldError } = props;

  return (
    <>
      {designName ? (
        <DesignInUse name={designName} busy={busy} onLeave={onLeaveDesign} />
      ) : (
        <ReadyStylePickers {...props} showcase={showcase} />
      )}
      <DesignsLink />

      <LookTextFields values={draft} category={draft.category} set={set} fieldError={fieldError} />
    </>
  );
}
