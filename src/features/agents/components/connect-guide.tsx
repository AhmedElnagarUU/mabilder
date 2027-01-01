"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { panel, secondaryButton } from "@/features/shop/components/styles";
import { Link } from "@/shared/i18n/navigation";
import { Icon } from "@/shared/ui/icon";
import { appLinks, ConnectSteps, type StepsName } from "./connect-steps";

const apps = ["claude", "chatgpt", "other"] as const;
const devices = ["computer", "phone"] as const;

type App = (typeof apps)[number];
type Device = (typeof devices)[number];

const steps: Record<"claude" | "chatgpt", Record<Device, StepsName>> = {
  claude: { computer: "claudeComputer", phone: "claudePhone" },
  chatgpt: { computer: "chatgptComputer", phone: "chatgptPhone" },
};

function AppTabs({ app, onChange }: { app: App; onChange: (app: App) => void }) {
  const t = useTranslations("agents.start");

  return (
    <div role="group" aria-label={t("app")} className="grid grid-cols-3 gap-1 rounded-full border border-line p-1">
      {apps.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === app}
          onClick={() => onChange(name)}
          className={`min-h-11 rounded-full text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
            name === app ? "bg-accent font-medium text-on-accent" : "text-soft hover:text-ink"
          }`}
        >
          {t(name)}
        </button>
      ))}
    </div>
  );
}

function DeviceTabs({ device, onChange }: { device: Device; onChange: (device: Device) => void }) {
  const t = useTranslations("agents.start");

  return (
    <div role="group" aria-label={t("device")} className="flex gap-6 border-b border-line">
      {devices.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === device}
          onClick={() => onChange(name)}
          className={`-mb-px min-h-11 border-b-2 px-1 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
            name === device ? "border-accent text-accent" : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {t(name)}
        </button>
      ))}
    </div>
  );
}

export function ConnectGuide() {
  const t = useTranslations("agents.start");
  const [app, setApp] = useState<App>("claude");
  const [device, setDevice] = useState<Device>("computer");

  return (
    <section className={`${panel} space-y-4`}>
      <h2 className="text-lg font-medium text-ink">{t("add")}</h2>
      <AppTabs app={app} onChange={setApp} />
      {app === "other" ? (
        <p className="text-base leading-normal text-soft">{t("otherBody")}</p>
      ) : (
        <>
          <DeviceTabs device={device} onChange={setDevice} />
          <ConnectSteps name={steps[app][device]} />
          {device === "computer" ? (
            <a href={appLinks[app]} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} w-full`}>
              <Icon name="external" className="h-4 w-4" />
              {t(`open.${app}`)}
            </a>
          ) : (
            <button type="button" onClick={() => setDevice("computer")} className={`${secondaryButton} w-full`}>
              {t("showComputer")}
            </button>
          )}
        </>
      )}
      <Link href="/help/ai-agents" className="inline-flex min-h-11 items-center text-[15px] text-accent underline underline-offset-4">
        {t("guide")}
      </Link>
    </section>
  );
}
