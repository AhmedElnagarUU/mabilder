"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cardClass, CardName } from "./fields";

const FEW = 3;

type Props<Name extends string> = {
  label: string;
  names: readonly Name[];
  value: Name;
  nameOf: (name: Name) => string;
  picture: (name: Name) => ReactNode;
  allowed?: (name: Name) => boolean;
  // Why some cannot be chosen. Shown only when there are such.
  note?: string;
  onPick: (name: Name) => void;
};

// A few pictures to choose from, with the one in use always among them, and all of them on request.
export function StyleChoice<Name extends string>({ label, names, value, nameOf, picture, allowed = () => true, note, onPick }: Props<Name>) {
  const t = useTranslations("shop.customize");
  const [all, setAll] = useState(false);
  // A style that is no longer offered stays for the store that has it.
  const every = names.includes(value) ? names : [value, ...names];
  const first = every.slice(0, FEW);
  const few = first.includes(value) ? first : [...first.slice(0, FEW - 1), value];
  const shown = all ? every : few;

  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-[15px] font-medium text-soft">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {shown.map((name) => (
          <button key={name} type="button" aria-pressed={value === name} disabled={!allowed(name)} onClick={() => onPick(name)} className={cardClass(value === name)}>
            {picture(name)}
            <CardName selected={value === name}>{nameOf(name)}</CardName>
          </button>
        ))}
      </div>
      {note && !shown.every(allowed) ? <p className="mt-2 text-[15px] text-muted">{note}</p> : null}
      {every.length > FEW ? (
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mx-auto mt-1 block min-h-11 px-4 text-base text-accent">
          {all ? t("seeLess") : t("seeAll", { count: every.length })}
        </button>
      ) : null}
    </div>
  );
}
