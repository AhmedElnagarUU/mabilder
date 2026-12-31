"use client";

import { useState, type FormEvent } from "react";
import { SidePanel } from "@/features/shop/components/side-panel";
import { quietButton, shopInput } from "@/features/shop/components/styles";
import { useRouter } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { postAdmin } from "../request";

const dangerButton = buttonClass("danger", "lg", "w-full text-base!");

export function StoreActions({ storeId, name, closed }: { storeId: string; name: string; closed: boolean }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change(action: "close" | "open", body?: unknown): Promise<void> {
    setBusy(true);
    setError("");
    const result = await postAdmin(`/api/admin/stores/${storeId}/${action}`, body);
    setBusy(false);

    if (result.ok) {
      setAsking(false);
      setReason("");
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  function close(event: FormEvent): void {
    event.preventDefault();
    void change("close", { reason });
  }

  const alert = error ? (
    <p role="alert" className="text-[15px] text-danger">
      {error}
    </p>
  ) : null;

  if (closed) {
    return (
      <div className="space-y-3">
        <button type="button" disabled={busy} onClick={() => void change("open")} className={buttonClass("accent", "lg", "w-full text-base!")}>
          Allow this store again
        </button>
        {alert}
      </div>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setAsking(true)} className={dangerButton}>
        <Icon name="lock" className="h-5 w-5" />
        Close this store
      </button>
      {asking ? (
        <SidePanel title={`Close ${name}?`} closeLabel="Cancel" onClose={() => setAsking(false)}>
          <form onSubmit={close} className="space-y-4">
            <p className="text-[15px] text-muted">
              Customers cannot open the store or order. Nothing is deleted. The seller cannot open it again, and sees your
              reason.
            </p>
            <label className="block space-y-2">
              <span className="text-[15px] text-soft">Reason for the seller</span>
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
                minLength={3}
                maxLength={500}
                rows={4}
                className={`${shopInput} resize-y`}
              />
            </label>
            {alert}
            <button type="submit" disabled={busy || reason.trim().length < 3} className={dangerButton}>
              {busy ? "Closing..." : "Close the store"}
            </button>
            <button type="button" onClick={() => setAsking(false)} className={`${quietButton} w-full`}>
              Keep it open
            </button>
          </form>
        </SidePanel>
      ) : null}
    </>
  );
}
