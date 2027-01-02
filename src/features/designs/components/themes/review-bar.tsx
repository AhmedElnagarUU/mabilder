import { useTranslations } from "next-intl";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import type { Device } from "../customize/store-frame";

type Props = {
  mine: boolean;
  onMine: (mine: boolean) => void;
  device: Device;
  onDevice: (device: Device) => void;
  inUse: boolean;
  onUse: () => void;
};

const devices = [["computer", "monitor"], ["phone", "phone"]] as const;

function optionClass(selected: boolean): string {
  return `inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 text-[14px] whitespace-nowrap outline-none min-[360px]:px-2.5 transition focus-visible:ring-2 focus-visible:ring-accent/60 sm:px-4 sm:text-[15px] ${
    selected ? "bg-accent/15 text-accent-bright" : "text-soft hover:text-ink"
  }`;
}

const line = <span aria-hidden className="h-6 w-px shrink-0 bg-white/15" />;

// Over the theme, at the bottom right in both languages (owner decision 2027-01-02).
export function ReviewBar({ mine, onMine, device, onDevice, inUse, onUse }: Props) {
  const t = useTranslations("shop.themes");
  const names = useTranslations("shop.customize.device");

  return (
    <div className="absolute end-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-10 flex items-center gap-0.5 rounded-full border border-white/15 bg-panel p-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.45)] sm:end-5 sm:gap-1.5 rtl:start-3 rtl:end-auto sm:rtl:start-5 sm:rtl:end-auto">
      <button type="button" aria-pressed={mine} onClick={() => onMine(!mine)} className={optionClass(mine)}>
        <Icon name="bag" className="hidden h-5 w-5 shrink-0 min-[360px]:block" />
        <span className="sm:hidden">{t("withMineShort")}</span>
        <span className="hidden sm:inline">{t("withMine")}</span>
      </button>
      {line}
      <div role="group" aria-label={names("label")} className="flex">
        {devices.map(([option, icon]) => (
          <button key={option} type="button" aria-label={names(option)} aria-pressed={device === option} onClick={() => onDevice(option)} className={optionClass(device === option)}>
            <Icon name={icon} className="h-5 w-5 shrink-0" />
            <span className="hidden sm:inline">{names(option)}</span>
          </button>
        ))}
      </div>
      {line}
      {inUse ? (
        <span className="px-2.5 text-[14px] whitespace-nowrap text-ok sm:px-4 sm:text-[15px]">{t("inUse")}</span>
      ) : (
        <button type="button" onClick={onUse} className={buttonClass("accent", "md", "min-h-11 px-3! text-[14px]! whitespace-nowrap sm:px-5! sm:text-[15px]!")}>
          <span className="sm:hidden">{t("useShort")}</span>
          <span className="hidden sm:inline">{t("useTheme")}</span>
        </button>
      )}
    </div>
  );
}
