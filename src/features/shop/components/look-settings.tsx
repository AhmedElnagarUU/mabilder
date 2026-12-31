"use client";

import { useTranslations } from "next-intl";
import { nichePhoto } from "@/features/stores/niches";
import { Icon } from "@/shared/ui/icon";
import type { SettingsDraft } from "../settings-draft";
import { DesignInUse, DesignsLink } from "./design-in-use";
import { FormField } from "./form-field";
import { PhotoInput } from "./photo-input";
import { chipClass, quietButton, shopInput } from "./styles";
import { StylePicker } from "./style-picker";

const accents = ["#b4532a", "#c2185b", "#6d28d9", "#1d4ed8", "#0f766e", "#b8860b"] as const;

export type SectionProps = {
  draft: SettingsDraft;
  set: <Key extends keyof SettingsDraft>(key: Key, value: SettingsDraft[Key]) => void;
  fieldError: (field: keyof SettingsDraft) => string | undefined;
};

type DesignProps = { designName: string | null; busy: boolean; onLeaveDesign: () => Promise<void> };

function ReadyStylePickers({ draft, set, fieldError }: SectionProps) {
  const t = useTranslations("shop.settings");

  return (
    <>
      <FormField group label={t("style")}>
        <StylePicker value={draft.style} category={draft.category} storeName={draft.name} onChange={(style) => set("style", style)} />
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

export function LookSettings({ designName, busy, onLeaveDesign, ...props }: SectionProps & DesignProps) {
  const t = useTranslations("shop.settings");
  const { draft, set, fieldError } = props;

  return (
    <>
      {designName ? (
        <DesignInUse name={designName} busy={busy} onLeave={onLeaveDesign} />
      ) : (
        <ReadyStylePickers {...props} />
      )}
      <DesignsLink />

      <FormField label={t("headline")} hint={t("headlineHint")} error={fieldError("headline")}>
        <input className={shopInput} dir="auto" maxLength={90} value={draft.headline} onChange={(event) => set("headline", event.target.value)} />
      </FormField>
      <FormField label={t("tagline")} error={fieldError("tagline")}>
        <textarea className={`${shopInput} resize-y`} dir="auto" rows={3} maxLength={200} value={draft.tagline} onChange={(event) => set("tagline", event.target.value)} />
      </FormField>

      <FormField group label={t("cover")} error={fieldError("coverUrl")}>
        {draft.coverUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={draft.coverUrl} alt="" className="aspect-video w-full rounded-xl object-cover" />
            <button type="button" onClick={() => set("coverUrl", "")} className={`${quietButton} mt-2 w-full`}>
              {t("removeCover")}
            </button>
          </>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={nichePhoto(draft.category)} alt="" className="mb-2 aspect-video w-full rounded-xl object-cover" />
            <p className="mb-2 text-[15px] text-muted">{t("sampleCover")}</p>
            <PhotoInput maxFiles={1} disabled={false} onAdd={(url) => set("coverUrl", url)} />
          </>
        )}
      </FormField>
    </>
  );
}
