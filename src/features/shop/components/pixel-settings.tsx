"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import type { PixelName, StorePixels } from "@/features/stores/marketing";
import { readPixelId } from "../pixel-id";
import { useStoreSave } from "../use-store-save";
import { ErrorMessage } from "./error-message";
import { FormField } from "./form-field";
import { primaryButton, quietButton, shopInput } from "./styles";

const pixelExamples: Record<PixelName, string> = {
  meta: "123456789012345",
  tiktok: "C4ABCDEFGHIJ12345678",
  snapchat: "12ab34cd-12ab-34cd-56ef-1234567890ab",
  ga4: "G-ABC1234567",
  clarity: "abcde12345",
};

// One platform's settings, inside the side panel. Each platform is saved on its own.
export function PixelSettings({
  name,
  savedId,
  onSaved,
}: {
  name: PixelName;
  savedId: string | null;
  onSaved: (pixels: StorePixels) => void;
}) {
  const t = useTranslations("shop.marketing");
  const common = useTranslations("shop.common");
  const { busy, error, save } = useStoreSave();
  const [text, setText] = useState(savedId ?? "");
  const [invalid, setInvalid] = useState(false);

  async function store(id: string | null): Promise<void> {
    const updated = await save({ pixels: { [name]: id } });

    if (updated) {
      onSaved(updated.pixels);
    }
  }

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    const id = readPixelId(name, text);
    setInvalid(id === undefined);

    if (id !== undefined) {
      await store(id);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="space-y-5">
      <p className="text-[15px] text-muted">{t("pixelHelp")}</p>
      <FormField
        label={t(`pixels.${name}.label`)}
        // Isolated, so that an id keeps its order inside Arabic text.
        hint={t(`pixels.${name}.hint`, { example: `\u2066${pixelExamples[name]}\u2069` })}
        error={invalid ? t(`errors.${name}`) : undefined}
      >
        <input
          className={shopInput}
          dir="ltr"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          value={text}
          onChange={(event) => {
            setInvalid(false);
            setText(event.target.value);
          }}
        />
      </FormField>
      <ErrorMessage code={error} />
      <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
        {busy ? common("saving") : common("save")}
      </button>
      {savedId ? (
        <button type="button" disabled={busy} onClick={() => void store(null)} className={`${quietButton} w-full`}>
          {t("removePixel")}
        </button>
      ) : null}
    </form>
  );
}
