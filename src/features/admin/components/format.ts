import type { ActivityType } from "@/features/activity/types";

export function formatDateTime(value: string | null): string {
  if (!value) {
    return "Never";
  }

  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).concat(" UTC");
}

export function formatDate(value: string | null): string {
  if (!value) {
    return "Unknown";
  }

  return new Date(value).toLocaleDateString("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
}

const units: [Intl.RelativeTimeFormatUnit, number][] = [["day", 86_400], ["hour", 3600], ["minute", 60]];

// "3 hours ago", "in 2 days", "tomorrow".
export function relativeTime(value: string, now: number = Date.now()): string {
  const seconds = (new Date(value).getTime() - now) / 1000;

  if (Math.abs(seconds) < 60) {
    return "just now";
  }

  const [unit, size] = units.find(([, length]) => Math.abs(seconds) >= length) ?? ["minute", 60];

  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.round(seconds / size), unit);
}

export function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function countOf(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export const activityLabels: Record<ActivityType, string> = {
  signed_up: "Created the account",
  signed_in: "Signed in",
  site_created: "Created the website",
  site_generated: "Website draft generated",
  site_generation_failed: "Website draft failed",
  content_saved: "Saved website changes",
  project_added: "Added a project",
  project_updated: "Updated a project",
  project_deleted: "Deleted a project",
  payment_submitted: "Submitted a payment",
  payment_approved: "Payment approved",
  payment_rejected: "Payment rejected",
  plan_changed: "Plan changed",
  account_deactivated: "Account deactivated",
  account_activated: "Account activated",
  feedback_sent: "Sent feedback",
  feedback_replied: "Feedback replied to",
  store_closed: "Store closed by you",
  store_opened: "Store opened again by you",
};
