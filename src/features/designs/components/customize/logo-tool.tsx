"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { PhotoInput } from "@/features/shop/components/photo-input";
import { chipClass, secondaryButton } from "@/features/shop/components/styles";
import { Toggle } from "@/features/shop/components/toggle";
import { logoSizes, type StoreLogo } from "@/features/stores/logo";
import { isLogoFaint, plateColor } from "@/features/storefront/logo";
import type { OwnContent } from "../../types";
import { cardClass, CardName } from "./fields";
import { measureLink, prepareLogo, type LogoFacts } from "./logo-file";
import { StoreName } from "./store-name";

type Props = {
  content: OwnContent;
  storeName: string;
  onChange: (changes: Partial<OwnContent>) => void;
};

function LogoSettings({ logo, content, onChange }: { logo: StoreLogo; content: OwnContent; onChange: (logo: StoreLogo) => void }) {
  const t = useTranslations("shop.customize.logo");

  return (
    <>
      {isLogoFaint(logo, content.design) ? (
        <div role="alert" className="space-y-3 rounded-xl border border-warn/30 bg-warn-soft p-3 text-[15px] text-warn">
          <p>{t("faint")}</p>
          <button type="button" className={`${secondaryButton} w-full`} onClick={() => onChange({ ...logo, plate: true })}>
            {t("addPlate")}
          </button>
        </div>
      ) : null}
      <div role="group" aria-label={t("size")} className="grid grid-cols-3 gap-2">
        {logoSizes.map((size) => (
          <button key={size} type="button" aria-pressed={logo.size === size} onClick={() => onChange({ ...logo, size })} className={`${chipClass(logo.size === size)} px-2!`}>
            {t(`sizes.${size}`)}
          </button>
        ))}
      </div>
      <Toggle label={t("plate")} hint={t("plateHint")} checked={logo.plate} onChange={(plate) => onChange({ ...logo, plate })} />
    </>
  );
}

// The store's name in its own letters, or a picture the seller adds.
export function LogoTool({ content, storeName, onChange }: Props) {
  const t = useTranslations("shop.customize.logo");
  const { logo, design } = content;
  // The logo stays at hand while the name is tried out.
  const [added, setAdded] = useState(logo);
  const [adding, setAdding] = useState(false);
  const [broken, setBroken] = useState(false);
  const facts = useRef<LogoFacts | null>(null);
  const mine = logo ?? added;

  function setLogo(next: StoreLogo): void {
    setAdded(next);
    onChange({ logo: next });
  }

  async function prepare(file: File): Promise<File> {
    const prepared = await prepareLogo(file);
    facts.current = prepared.facts;
    return prepared.file;
  }

  async function add(url: string): Promise<void> {
    const measured = facts.current ?? (await measureLink(url));
    facts.current = null;
    setBroken(!measured);

    if (measured) {
      setLogo({ url, ...measured, size: mine?.size ?? "medium", plate: false });
      setAdding(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <button type="button" aria-pressed={!logo} onClick={() => onChange({ logo: null })} className={cardClass(!logo)}>
          <span className="grid h-20 place-items-center overflow-hidden rounded-xl px-2" style={{ background: design.palette.background, color: design.palette.ink }}>
            <StoreName fonts={design.fonts} name={storeName} />
          </span>
          <CardName selected={!logo}>{t("name")}</CardName>
        </button>
        <button type="button" aria-pressed={Boolean(logo)} onClick={() => (mine ? setLogo(mine) : setAdding(true))} className={cardClass(Boolean(logo))}>
          <span className="grid h-20 place-items-center rounded-xl p-2 text-3xl" style={{ background: design.palette.background, color: design.palette.ink }}>
            {mine ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mine.url} alt="" className="max-h-14 max-w-full rounded-md object-contain" style={mine.plate ? { background: plateColor(mine), padding: 6 } : undefined} />
            ) : (
              <span aria-hidden>+</span>
            )}
          </span>
          <CardName selected={Boolean(logo)}>{t(mine ? "mine" : "add")}</CardName>
        </button>
      </div>

      {logo ? <LogoSettings logo={logo} content={content} onChange={setLogo} /> : null}

      {adding ? (
        <div className="space-y-2">
          <p className="text-[15px] text-muted">{t("best")}</p>
          <PhotoInput maxFiles={1} disabled={false} prepare={prepare} onAdd={(url) => void add(url)} />
          {broken ? (
            <p role="alert" className="text-[15px] text-danger">
              {t("broken")}
            </p>
          ) : null}
        </div>
      ) : mine ? (
        <button type="button" onClick={() => setAdding(true)} className={`${secondaryButton} w-full`}>
          {t("change")}
        </button>
      ) : null}
    </div>
  );
}
