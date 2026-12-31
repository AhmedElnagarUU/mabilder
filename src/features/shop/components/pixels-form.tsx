"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { pixelNames, type PixelName, type StorePixels } from "@/features/stores/marketing";
import { readPixelsDraft, toPixelsDraft, type PixelsDraft } from "../marketing-draft";
import { useStoreSave } from "../use-store-save";
import { FormField } from "./form-field";
import { SaveStatusBar } from "./save-status-bar";
import { shopInput } from "./styles";

const pixelExamples: Record<PixelName, string> = {
  meta: "123456789012345",
  tiktok: "C4ABCDEFGHIJ12345678",
  snapchat: "12ab34cd-12ab-34cd-56ef-1234567890ab",
  ga4: "G-ABC1234567",
  clarity: "abcde12345",
};

export function PixelsForm({ pixels }: { pixels: StorePixels }) {
  const t = useTranslations("shop.marketing");
  const { busy, done, error, fail, save, edited } = useStoreSave();
  const [saved, setSaved] = useState(pixels);
  const [draft, setDraft] = useState(() => toPixelsDraft(pixels));
  const [invalid, setInvalid] = useState<(keyof PixelsDraft)[]>([]);

  function set(key: keyof PixelsDraft, value: string): void {
    edited();
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function fieldError(field: keyof PixelsDraft): string | undefined {
    return invalid.includes(field) ? t(`errors.${field}`) : undefined;
  }

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    const read = readPixelsDraft(saved, draft);
    setInvalid(read.ok ? [] : read.fields);

    if (!read.ok) {
      fail("invalid_request");
      return;
    }

    const updated = await save({ pixels: read.changes });

    if (updated) {
      setSaved(updated.pixels);
      setDraft(toPixelsDraft(updated.pixels));
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="space-y-5">
      <h2 className="text-lg font-medium text-ink">{t("ads")}</h2>
      <p className="text-[15px] text-muted">{t("adsHint")}</p>
      {pixelNames.map((name) => (
        <FormField
          key={name}
          label={t(`pixels.${name}.label`)}
          // Isolated, so that an id keeps its order inside Arabic text.
          hint={t(`pixels.${name}.hint`, { example: `\u2066${pixelExamples[name]}\u2069` })}
          error={fieldError(name)}
        >
          <input
            className={shopInput}
            dir="ltr"
            autoCapitalize="none"
            spellCheck={false}
            value={draft[name]}
            onChange={(event) => set(name, event.target.value)}
          />
        </FormField>
      ))}
      <SaveStatusBar busy={busy} done={done} error={error} />
    </form>
  );
}
