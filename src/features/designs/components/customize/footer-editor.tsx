"use client";

import { useTranslations } from "next-intl";
import { Toggle } from "@/features/shop/components/toggle";
import type { DesignPalette } from "@/features/stores/design";
import { footerTones, socialNames, socialUrl, type StoreEnding } from "@/features/stores/ending";
import { designColors } from "@/features/storefront/colors";
import { cardClass, CardName, TextField } from "./fields";

type Footer = StoreEnding["footer"];
type Props = {
  ending: StoreEnding;
  // The words under the name while the seller wrote none.
  about: string;
  // The words of the WhatsApp link, in the same case.
  whatsapp: string;
  palette: DesignPalette;
  onChange: (ending: StoreEnding, field?: string) => void;
};

const socialLabels = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" };

export function FooterEditor({ ending, about, whatsapp, palette, onChange }: Props) {
  const t = useTranslations("shop.customize.ending");
  const link = useTranslations("shop.customize.whatsapp");
  const { footer } = ending;
  const colors = designColors(palette);
  const tones: Record<Footer["tone"], [string, string]> = {
    dark: [colors.foot, colors.onFoot], soft: [colors.soft, colors.onSoft], accent: [colors.accent, colors.onAccent],
  };
  const change = (changes: Partial<Footer>, field?: string) => onChange({ ...ending, footer: { ...footer, ...changes } }, field && `footer.${field}`);

  return (
    <div className="space-y-4">
      <div role="group" aria-label={t("color")}>
        <p className="mb-2 text-[15px] font-medium text-soft">{t("color")}</p>
        <div className="grid grid-cols-3 gap-2">
          {footerTones.map((tone) => (
            <button key={tone} type="button" aria-pressed={footer.tone === tone} onClick={() => change({ tone })} className={cardClass(footer.tone === tone)}>
              <span aria-hidden className="grid h-13 place-items-center rounded-xl border border-black/10 text-[17px] font-medium" style={{ background: tones[tone][0], color: tones[tone][1] }}>
                Aa
              </span>
              <CardName selected={footer.tone === tone}>{t(`tones.${tone}`)}</CardName>
            </button>
          ))}
        </div>
      </div>
      <TextField label={t("about")} value={footer.about} placeholder={about} max={300} rows={3} onChange={(value) => change({ about: value }, "about")} />
      <TextField label={t("address")} value={footer.address} placeholder={t("addressExample")} max={160} onChange={(address) => change({ address }, "address")} />
      <TextField label={t("hours")} value={footer.hours} placeholder={t("hoursExample")} max={120} onChange={(hours) => change({ hours }, "hours")} />
      {socialNames.map((name) => (
        <TextField
          key={name}
          label={socialLabels[name]}
          value={footer[name]}
          placeholder="@"
          max={200}
          error={footer[name].trim() && !socialUrl(name, footer[name]) ? t("badLink", { name: socialLabels[name] }) : undefined}
          onChange={(value) => change({ [name]: value }, name)}
        />
      ))}
      <div className="border-t border-line-soft pt-2">
        <Toggle label={t("groups")} checked={footer.groups} onChange={(groups) => change({ groups })} />
        <Toggle label={t("help")} checked={footer.help} onChange={(help) => change({ help })} />
        {footer.help ? (
          <div className="space-y-3 pt-1">
            <Toggle label={link("show")} hint={link("inFooter")} checked={!footer.whatsapp.hidden} onChange={(shown) => change({ whatsapp: { ...footer.whatsapp, hidden: !shown } })} />
            {footer.whatsapp.hidden ? null : (
              <TextField label={link("words")} value={footer.whatsapp.text} placeholder={whatsapp} max={40} onChange={(text) => change({ whatsapp: { ...footer.whatsapp, text } }, "whatsapp")} />
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
