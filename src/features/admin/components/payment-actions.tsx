"use client";

import { useState } from "react";
import { shopInput } from "@/features/shop/components/styles";
import { useRouter } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { postAdmin } from "../request";

const wide = "w-full text-base!";

// Rejecting takes a second press: it cannot be taken back, and the seller sees the note.
export function PaymentActions({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function decide(decision: "approve" | "reject"): Promise<void> {
    setBusy(true);
    setError("");
    const text = note.trim();
    const result = await postAdmin(`/api/admin/payments/${paymentId}/${decision}`, decision === "reject" && text ? { note: text } : {});
    setBusy(false);

    if (result.ok) {
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="space-y-3">
      {rejecting ? (
        <label className="block space-y-2">
          <span className="text-[15px] text-soft">Why? The seller sees this (optional)</span>
          <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} rows={2} className={`${shopInput} resize-y`} />
        </label>
      ) : null}
      <div className="grid grid-cols-2 gap-2.5">
        {rejecting ? (
          <>
            <button type="button" disabled={busy} onClick={() => setRejecting(false)} className={buttonClass("secondary", "lg", wide)}>
              Go back
            </button>
            <button type="button" disabled={busy} onClick={() => void decide("reject")} className={buttonClass("danger", "lg", wide)}>
              Reject it
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={() => setRejecting(true)} className={buttonClass("danger", "lg", wide)}>
              Reject
            </button>
            <button type="button" disabled={busy} onClick={() => void decide("approve")} className={buttonClass("accent", "lg", wide)}>
              <Icon name="check" className="h-5 w-5" />
              Approve
            </button>
          </>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
