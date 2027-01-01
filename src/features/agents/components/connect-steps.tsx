import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

// The menus of these apps change: each step names what its screen says now, in English as the apps show it.
const stepKeys = {
  claudeComputer: ["open", "add", "paste", "connect"],
  claudePhone: ["first", "open", "choose"],
  chatgptComputer: ["open", "add", "fill", "allow", "use"],
  chatgptPhone: ["no", "instead"],
} as const;

export type StepsName = keyof typeof stepKeys;

export const appLinks = {
  claude: "https://claude.ai/customize/connectors",
  chatgpt: "https://chatgpt.com/plugins",
} as const;

const marks = {
  b: (words: ReactNode) => <b className="font-semibold text-accent-bright">{words}</b>,
  small: (words: ReactNode) => <small className="mt-0.5 block text-[14px] text-muted">{words}</small>,
};

export function ConnectSteps({ name }: { name: StepsName }) {
  const t = useTranslations(`agents.steps.${name}`);
  // The keys differ per app, so the shared reader takes plain text.
  const read = t.rich as (key: string, values: typeof marks) => ReactNode;

  return (
    <div className="space-y-4">
      <ol className="space-y-3">
        {stepKeys[name].map((key, index) => (
          <li key={key} className="flex gap-3 text-base leading-normal text-soft">
            <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15 text-[14px] text-accent">
              {index + 1}
            </span>
            <span className="min-w-0">{read(key, marks)}</span>
          </li>
        ))}
      </ol>
      <p className="text-[14px] leading-normal text-muted">{t("note")}</p>
    </div>
  );
}
