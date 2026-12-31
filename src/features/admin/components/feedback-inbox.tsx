import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import type { FeedbackEntry, FeedbackListQuery, FeedbackPage, FeedbackStatus } from "../../feedback/types";
import { FeedbackItemActions } from "./feedback-item-actions";
import { countOf, formatDateTime, relativeTime } from "./format";
import { Avatar, EmptyState, FilterChips, Pager } from "./parts";

const PATH = "/admin/feedback";

const tabs: { label: string; status?: FeedbackStatus }[] = [
  { label: "All" },
  { label: "New", status: "new" },
  { label: "Read", status: "read" },
  { label: "Resolved", status: "resolved" },
];

const statusTones: Record<FeedbackStatus, "info" | "neutral" | "success"> = {
  new: "info",
  read: "neutral",
  resolved: "success",
};

function FeedbackCard({ item }: { item: FeedbackEntry }) {
  const about = [item.rating ? `${item.rating}/5` : "", item.page ?? ""].filter(Boolean).join(" · ");

  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <Avatar name={item.userName || item.userEmail} />
        <div className="min-w-0 flex-1">
          <Link href={`/admin/users/${item.userId}`} className="block truncate font-medium text-ink hover:text-accent">
            {item.userName || item.userEmail || "(no name)"}
          </Link>
          <p className="truncate text-sm text-muted">{relativeTime(item.createdAt)}</p>
        </div>
        <Badge tone={statusTones[item.status]}>{item.status}</Badge>
      </div>

      <p className="mt-3 text-base break-words whitespace-pre-wrap">{item.message}</p>
      {about ? <p className="mt-2 text-[13px] break-all text-muted">{about}</p> : null}

      {item.reply ? (
        <div className="mt-3 rounded-xl border border-line-soft p-3 text-[15px]">
          <p className="mb-1 text-sm text-muted">Your reply · {formatDateTime(item.repliedAt)}</p>
          <p className="break-words whitespace-pre-wrap">{item.reply}</p>
        </div>
      ) : null}

      <div className="mt-4">
        <FeedbackItemActions feedbackId={item.id} status={item.status} />
      </div>
    </Card>
  );
}

export function FeedbackInbox({ page, query }: { page: FeedbackPage; query: FeedbackListQuery }) {
  const { status } = query;

  return (
    <div className="max-w-3xl">
      <FilterChips
        pathname={PATH}
        label="Message status"
        chips={tabs.map((tab) => ({ label: tab.label, query: { status: tab.status }, selected: tab.status === status }))}
      />

      {page.items.length === 0 ? (
        <EmptyState icon="message" title="No messages here" text="What sellers write to you shows here." />
      ) : (
        <>
          <ul className="grid gap-3">
            {page.items.map((item) => (
              <li key={item.id}>
                <FeedbackCard item={item} />
              </li>
            ))}
          </ul>
          <Pager pathname={PATH} query={{ status }} page={page.page} pageCount={page.pageCount}>
            {countOf(page.total, "message")}
          </Pager>
        </>
      )}
    </div>
  );
}
