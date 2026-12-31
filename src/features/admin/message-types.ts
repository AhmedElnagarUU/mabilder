import { z } from "zod";

export const messageGroups = ["all", "trial", "trial_ending", "active", "expired", "no_store"] as const;

export type MessageGroup = (typeof messageGroups)[number];

export const MAX_PICKED_PEOPLE = 50;
export const MAX_MESSAGE_LENGTH = 2000;

// More people get the message in their dashboard only: mass email needs a way to unsubscribe, and has daily limits.
export const MAX_EMAILS = 20;

const content = {
  text: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
  email: z.boolean().default(false),
};

export const sendMessageSchema = z.union([
  z.object({ group: z.enum(messageGroups), ...content }).strict(),
  z.object({ userIds: z.array(z.string().max(40)).min(1).max(MAX_PICKED_PEOPLE), ...content }).strict(),
]);

export type SendMessageResult =
  | { ok: true; sent: number }
  | { ok: false; code: "invalid_request" | "no_recipients" | "too_many_emails" };
