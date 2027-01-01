import { getTranslations } from "next-intl/server";
import { LocalTime } from "@/features/shop/components/local-time";
import { panel } from "@/features/shop/components/styles";
import { Badge } from "@/shared/ui/badge";
import type { AgentAction } from "../actions/types";

const tones = { done: "success", partly: "neutral", refused: "danger" } as const;

export async function ActionList({ actions }: { actions: AgentAction[] }) {
  const t = await getTranslations("agents.actions");

  if (actions.length === 0) {
    return <p className={`${panel} text-[15px] text-muted`}>{t("empty")}</p>;
  }

  return (
    <ul className={`${panel} divide-y divide-line-soft`}>
      {actions.map((action) => (
        <li key={action.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="text-[15px] text-ink">{t.has(`tools.${action.tool}`) ? t(`tools.${action.tool}`) : action.tool}</p>
            {action.subject ? (
              <p className="truncate text-[14px] text-soft">
                <bdi>{action.subject}</bdi>
              </p>
            ) : null}
            <p className="text-[14px] text-muted">
              <LocalTime value={action.createdAt} />
            </p>
          </div>
          <Badge tone={tones[action.outcome]}>{t(`outcomes.${action.outcome}`)}</Badge>
        </li>
      ))}
    </ul>
  );
}
