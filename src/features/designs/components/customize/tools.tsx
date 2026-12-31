"use client";

import { useTranslations } from "next-intl";
import { Icon, type IconName } from "@/shared/ui/icon";

export const tools = ["logo", "colors", "letters", "first", "parts"] as const;
export type Tool = (typeof tools)[number];

const icons: Record<Tool, IconName | null> = { logo: "store", colors: "drop", letters: null, first: "image", parts: "rows" };

export function ToolBar({ tool, onOpen }: { tool: Tool | null; onOpen: (tool: Tool) => void }) {
  const t = useTranslations("shop.customize.tools");

  return (
    <nav aria-label={t("label")} className="grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:gap-1.5 lg:border-0 lg:px-4 lg:pt-4">
      {tools.map((name) => {
        const icon = icons[name];

        return (
          <button
            key={name}
            type="button"
            aria-pressed={tool === name}
            onClick={() => onOpen(name)}
            className={`flex min-h-16 min-w-0 flex-col items-center justify-start gap-1 px-0.5 pt-2.5 pb-1.5 text-center text-[13px] leading-tight outline-none focus-visible:ring-2 focus-visible:ring-accent/40 lg:rounded-xl lg:border ${
              tool === name ? "text-accent lg:border-accent lg:bg-accent/10" : "text-soft lg:border-line-soft"
            }`}
          >
            {icon ? <Icon name={icon} className="h-5 w-5 shrink-0" /> : <span aria-hidden className="h-5 text-[17px] leading-5 font-medium">Aa</span>}
            <span className="max-w-full break-words">{t(name)}</span>
          </button>
        );
      })}
    </nav>
  );
}
