"use client";

import { useState } from "react";
import { chipClass, shopInput } from "@/features/shop/components/styles";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { MAX_EMAILS, MAX_MESSAGE_LENGTH, messageGroups, type MessageGroup } from "../message-types";
import { postAdmin } from "../request";
import { countOf } from "./format";
import { PeoplePicker, type Person } from "./people-picker";

const groupLabels: Record<MessageGroup, string> = {
  all: "Everyone",
  trial: "Free trial",
  trial_ending: "Trial ends this week",
  active: "Pro",
  expired: "Plan ended",
  no_store: "No store yet",
};

type Target = MessageGroup | "people";

export function MessageForm({ counts, initialPeople }: { counts: Record<MessageGroup, number>; initialPeople: Person[] }) {
  const [target, setTarget] = useState<Target | null>(initialPeople.length > 0 ? "people" : null);
  const [people, setPeople] = useState(initialPeople);
  const [text, setText] = useState("");
  const [email, setEmail] = useState(false);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<number | null>(null);

  const count = target === null ? 0 : target === "people" ? people.length : counts[target];
  const canEmail = count <= MAX_EMAILS;
  const receivers = count === 1 && target === "people" ? people[0].name || people[0].email : countOf(count, "seller");

  async function send(): Promise<void> {
    setBusy(true);
    setError("");
    const to = target === "people" ? { userIds: people.map(({ id }) => id) } : { group: target };
    const result = await postAdmin<{ sent: number }>("/api/admin/messages", { ...to, text, email: email && canEmail });
    setBusy(false);
    setAsking(false);

    if (result.ok) {
      setSent(result.data.sent);
    } else {
      setError(result.error);
    }
  }

  if (sent !== null) {
    return (
      <div className="max-w-xl space-y-4">
        <p role="status" className="text-lg text-ink">
          Sent to {countOf(sent, "seller")}. They see it in the bell of their dashboard.
        </p>
        <Link href="/admin/feedback" className={buttonClass("secondary", "lg", "w-full text-base!")}>
          Back to Messages
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-base font-medium">Who gets it?</legend>
        <div className="flex flex-wrap gap-2">
          {messageGroups.map((group) => (
            <button key={group} type="button" aria-pressed={target === group} onClick={() => setTarget(group)} className={chipClass(target === group)}>
              {groupLabels[group]} · {counts[group]}
            </button>
          ))}
          <button type="button" aria-pressed={target === "people"} onClick={() => setTarget("people")} className={chipClass(target === "people")}>
            Choose people
          </button>
        </div>
        {target === "people" ? <PeoplePicker people={people} onChange={setPeople} /> : null}
      </fieldset>

      <label className="block space-y-2">
        <span className="text-base font-medium">Message</span>
        <textarea
          dir="auto"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          rows={6}
          placeholder="Write in the language the sellers read"
          className={`${shopInput} resize-y`}
        />
      </label>

      <label className="flex min-h-11 items-center gap-3 text-base">
        <input
          type="checkbox"
          checked={email && canEmail}
          disabled={!canEmail}
          onChange={(event) => setEmail(event.target.checked)}
          className="h-5 w-5 shrink-0 accent-accent"
        />
        <span>
          Send it by email too
          <span className="block text-sm text-muted">
            {canEmail ? "It always shows in the bell of their dashboard." : `Email works for ${MAX_EMAILS} people at most.`}
          </span>
        </span>
      </label>

      {error ? (
        <p role="alert" className="text-[15px] text-danger">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        disabled={count === 0 || text.trim() === ""}
        onClick={() => setAsking(true)}
        className={buttonClass("accent", "lg", "w-full text-base!")}
      >
        {count === 0 ? "Send" : `Send to ${receivers}`}
      </button>

      {asking ? (
        <ConfirmDialog
          title={`Send to ${receivers}?`}
          description="You cannot take a sent message back."
          confirmLabel={busy ? "Sending..." : "Send"}
          cancelLabel="Go back"
          busy={busy}
          onConfirm={() => void send()}
          onCancel={() => setAsking(false)}
        />
      ) : null}
    </div>
  );
}
