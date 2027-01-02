import { useRef, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { COMPUTER_WIDTH, PHONE, type Device } from "../customize/store-frame";
import { useBox, type Box } from "../customize/use-box";

// The room over and under a drawn phone: its edge, and the bar.
const PHONE_TOP = 20;
const PHONE_ROOM = 120;

// A computer page is never narrower than a real one, so on a small screen it is drawn smaller.
function computerStyle({ width, height }: Box): CSSProperties {
  const scale = Math.min(1, width / COMPUTER_WIDTH);
  return { width: width / scale, height: height / scale, transform: `scale(${scale})` };
}

function phoneStyle({ width, height }: Box): CSSProperties {
  const scale = Math.min(1, (height - PHONE_ROOM) / PHONE.height);
  return { ...PHONE, left: (width - PHONE.width * scale) / 2, top: PHONE_TOP, transform: `scale(${scale})` };
}

// The store in the theme. It fills the screen; only the phone version on a computer is drawn as a phone.
export function ThemeFrame({ path, title, device, wide }: { path: string; title: string; device: Device; wide: boolean }) {
  const t = useTranslations("shop.customize");
  const area = useRef<HTMLDivElement>(null);
  const box = useBox(area);
  const drawnPhone = wide && device === "phone";

  return (
    <div ref={area} className="absolute inset-0 grid place-items-center">
      <p className="text-[15px] text-muted">{t("loading")}</p>
      {box.height > 0 ? (
        <iframe
          src={path}
          title={title}
          // The place is measured from the left in both languages.
          className={`absolute top-0 left-0 origin-top-left border-0 ${drawnPhone ? "rounded-[2.25rem] ring-8 ring-neutral-800" : ""}`}
          style={drawnPhone ? phoneStyle(box) : device === "computer" ? computerStyle(box) : { width: "100%", height: "100%" }}
        />
      ) : null}
    </div>
  );
}
