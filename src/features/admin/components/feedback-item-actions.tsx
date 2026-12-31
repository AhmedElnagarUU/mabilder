"use client";

import { useState } from "react";
import { shopInput } from "@/features/shop/components/styles";
import { useRouter } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import type { FeedbackStatus } from "../../feedback/types";
import { postAdmin } from "../request";

const accentButton = buttonClass("accent", "lg", "w-full text-base!");
const plainButton = buttonClass("secondary", "lg", "w-full text-base!");

export function FeedbackItemActions({ feedbackId, status }: { feedbackId: string; status: FeedbackStatus }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState("");

  async function run(path: string, body: unknown): Promise<boolean> {
    setBusy(true);
    setError("");
    const result = await postAdmin(`/api/admin/feedback/${feedbackId}/${path}`, body);
    setBusy(false);

    if (result.ok) {
      router.refresh();
    } else {
      setError(result.error);
    }

    return result.ok;
  }

  async function sendReply(): Promise<void> {
    if (await run("reply", { reply })) {
      setReply("");
      setReplying(false);
    }
  }

  return (
    <div className="space-y-2.5">
      {replying ? (
        <>
          <textarea
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            maxLength={2000}
            rows={4}
            aria-label="Reply to the seller"
            placeholder="Write your reply"
            className={`${shopInput} resize-y`}
          />
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" disabled={busy} onClick={() => setReplying(false)} className={plainButton}>
              Go back
            </button>
            <button type="button" disabled={busy || reply.trim() === ""} onClick={() => void sendReply()} className={accentButton}>
              Send reply
            </button>
          </div>
        </>
      ) : (
        <>
          <button type="button" disabled={busy} onClick={() => setReplying(true)} className={status === "resolved" ? plainButton : accentButton}>
            {status === "resolved" ? "Reply again" : "Reply"}
          </button>
          {status !== "resolved" ? (
            <div className="grid auto-cols-fr grid-flow-col gap-2.5">
              {status === "new" ? (
                <button type="button" disabled={busy} onClick={() => void run("status", { status: "read" })} className={plainButton}>
                  Mark read
                </button>
              ) : null}
              <button type="button" disabled={busy} onClick={() => void run("status", { status: "resolved" })} className={plainButton}>
                Resolve
              </button>
            </div>
          ) : null}
        </>
      )}
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
