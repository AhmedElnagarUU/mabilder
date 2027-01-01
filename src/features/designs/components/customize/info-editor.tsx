"use client";

import { useTranslations } from "next-intl";
import { Toggle } from "@/features/shop/components/toggle";
import { noteNames, type NoteName, type StoreEnding } from "@/features/stores/ending";
import type { CustomizeStart } from "../../customize";
import { TextField } from "./fields";

type Props = {
  ending: StoreEnding;
  // The words the store shows while the seller wrote none.
  ready: CustomizeStart["defaults"]["notes"];
  onChange: (ending: StoreEnding, field?: string) => void;
};

export function InfoEditor({ ending, ready, onChange }: Props) {
  const t = useTranslations("shop.customize.ending");
  const { notes } = ending;
  const change = (name: NoteName, changes: Partial<StoreEnding["notes"][NoteName]>, field?: string) =>
    onChange({ ...ending, notes: { ...notes, [name]: { ...notes[name], ...changes } } }, field && `${name}.${field}`);

  return (
    <div className="space-y-4">
      <Toggle label={t("showAll")} checked={!notes.hidden} onChange={(shown) => onChange({ ...ending, notes: { ...notes, hidden: !shown } })} />
      {notes.hidden
        ? null
        : noteNames.map((name) => (
            <div key={name} role="group" aria-label={t(`notes.${name}`)} className="space-y-3 rounded-xl border border-line p-3">
              <Toggle label={t(`notes.${name}`)} checked={!notes[name].hidden} onChange={(shown) => change(name, { hidden: !shown })} />
              {notes[name].hidden ? null : (
                <>
                  <TextField label={t("title")} value={notes[name].title} placeholder={ready[name].title} max={40} onChange={(title) => change(name, { title }, "title")} />
                  <TextField
                    label={t(name === "delivery" ? "more" : "text")}
                    hint={name === "delivery" ? t("deliveryHint", { text: ready.delivery.text }) : undefined}
                    value={notes[name].text}
                    placeholder={name === "delivery" ? t("moreExample") : ready[name].text}
                    max={120}
                    onChange={(text) => change(name, { text }, "text")}
                  />
                </>
              )}
            </div>
          ))}
    </div>
  );
}
