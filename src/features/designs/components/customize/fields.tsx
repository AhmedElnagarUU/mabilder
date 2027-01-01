"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { PhotoInput } from "@/features/shop/components/photo-input";
import { quietButton, shopInput } from "@/features/shop/components/styles";
import { Icon } from "@/shared/ui/icon";

export function TextField({
  label, hint, error, value, placeholder, max, rows, onChange,
}: {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  placeholder?: string;
  max?: number;
  rows?: number;
  onChange: (value: string) => void;
}) {
  const shared = { className: `${shopInput} resize-y`, dir: "auto", maxLength: max, value, placeholder };

  return (
    <FormField label={label} hint={hint} error={error}>
      {rows ? (
        <textarea {...shared} rows={rows} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} onChange={(event) => onChange(event.target.value)} />
      )}
    </FormField>
  );
}

// One photo with a Change button; wide shows it large. onRemove is left out where a photo is always needed.
export function PhotoField({
  label, url, wide = false, removeLabel, onChange, onRemove,
}: {
  label: string;
  url?: string;
  wide?: boolean;
  removeLabel?: string;
  onChange: (url: string) => void;
  onRemove?: () => void;
}) {
  const t = useTranslations("shop.customize");
  const [open, setOpen] = useState(false);

  return (
    <div role="group" aria-label={label} className={`space-y-3 rounded-xl border-line ${wide ? "" : "border p-3"}`}>
      {wide && url ? (
        <div className="relative h-32 rounded-2xl bg-cover bg-center" style={{ backgroundImage: `url("${encodeURI(url)}")` }}>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="absolute end-3 bottom-3 min-h-11 rounded-full bg-white px-5 text-base font-medium text-black shadow">
            {t(open ? "close" : "changePhoto")}
          </button>
        </div>
      ) : (
      <div className="flex items-center gap-3">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
        ) : (
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-muted">
            <Icon name="image" className="h-5 w-5" />
          </span>
        )}
        <span className="min-w-0 flex-1 text-base text-ink">{label}</span>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 px-2 text-base font-medium text-accent">
          {t(open ? "close" : url ? "change" : "add")}
        </button>
      </div>
      )}
      {open ? (
        <>
          <PhotoInput
            maxFiles={1}
            disabled={false}
            onAdd={(added) => {
              onChange(added);
              setOpen(false);
            }}
          />
          {url && onRemove ? (
            <button type="button" onClick={onRemove} className={`${quietButton} w-full`}>
              {removeLabel ?? t("removePhoto")}
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export function PhotoList({ urls, max, onChange }: { urls: string[]; max: number; onChange: (urls: string[]) => void }) {
  const t = useTranslations("shop.photos");

  return (
    <div className="space-y-3">
      <ul className="grid grid-cols-3 gap-2">
        {urls.map((url, index) => (
          <li key={`${url}-${index}`} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="aspect-square w-full rounded-xl object-cover" />
            <button
              type="button"
              aria-label={t("remove")}
              onClick={() => onChange(urls.filter((_, position) => position !== index))}
              className="absolute end-1 top-1 grid h-11 w-11 place-items-center rounded-full bg-black/70 text-white"
            >
              <Icon name="trash" className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      {urls.length < max ? <PhotoInput maxFiles={max - urls.length} disabled={false} onAdd={(url) => onChange([...urls, url])} /> : null}
    </div>
  );
}

export function cardClass(selected: boolean): string {
  return `relative flex min-w-0 flex-col justify-start rounded-2xl border-2 p-1.5 text-center outline-none transition focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-45 ${
    selected ? "border-accent bg-accent/10" : "border-line-soft hover:border-line"
  }`;
}

export function CardName({ selected, children }: { selected: boolean; children: string }) {
  return <span className={`block px-1 pt-1.5 pb-1 text-[15px] leading-snug ${selected ? "text-accent" : "text-soft"}`}>{children}</span>;
}
