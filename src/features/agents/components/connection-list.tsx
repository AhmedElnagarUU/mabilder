"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { LocalTime } from "@/features/shop/components/local-time";
import { panel } from "@/features/shop/components/styles";
import { useRouter } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Icon } from "@/shared/ui/icon";
import type { AgentConnection } from "../types";

function ConnectionRow({ connection, onRemove }: { connection: AgentConnection; onRemove: () => void }) {
  const t = useTranslations("agents.list");

  return (
    <li className={`${panel} space-y-3`}>
      <div>
        <p className="font-medium break-all text-ink">
          <bdi>{connection.clientName}</bdi>
        </p>
        <p className="mt-1 text-[14px] text-muted">
          {t("created")} <LocalTime value={connection.createdAt} />
        </p>
        <p className="text-[14px] text-muted">
          {connection.lastUsedAt ? (
            <>
              {t("lastUsed")} <LocalTime value={connection.lastUsedAt} />
            </>
          ) : (
            t("neverUsed")
          )}
        </p>
      </div>
      <button type="button" onClick={onRemove} className={buttonClass("danger", "md", "w-full sm:w-auto")}>
        <Icon name="trash" className="h-4 w-4" />
        {t("remove")}
      </button>
    </li>
  );
}

export function ConnectionList({ connections }: { connections: AgentConnection[] }) {
  const t = useTranslations("agents.list");
  const router = useRouter();
  const [selected, setSelected] = useState<AgentConnection | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove(id: string): Promise<void> {
    setBusy(true);
    setFailed(false);

    try {
      const response = await fetch(`/api/agents/${encodeURIComponent(id)}`, { method: "DELETE" });

      // 404 means it is already gone.
      if (response.ok || response.status === 404) {
        router.refresh();
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    }

    setSelected(null);
    setBusy(false);
  }

  if (connections.length === 0) {
    return <p className={`${panel} text-[15px] text-muted`}>{t("empty")}</p>;
  }

  return (
    <div className="space-y-3">
      {failed ? (
        <p role="alert" className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-[15px] text-danger">
          {t("removeFailed")}
        </p>
      ) : null}
      <ul className="space-y-3">
        {connections.map((connection) => (
          <ConnectionRow key={connection.id} connection={connection} onRemove={() => setSelected(connection)} />
        ))}
      </ul>
      {selected ? (
        <ConfirmDialog
          title={t("removeTitle")}
          description={t("removeBody", { name: selected.clientName })}
          confirmLabel={t("remove")}
          cancelLabel={t("cancel")}
          onConfirm={() => void remove(selected.id)}
          onCancel={() => setSelected(null)}
          busy={busy}
          danger
        />
      ) : null}
    </div>
  );
}
