import { listAccess } from "../billing/plan-counts";
import { sendAdminMessage } from "../notifications/service";
import { listStoreNames } from "../stores/directory";
import {
  MAX_EMAILS,
  messageGroups,
  sendMessageSchema,
  type MessageGroup,
  type SendMessageResult,
} from "./message-types";
import { idsWithPlan } from "./plans";
import { findActiveUserIds, findUsersByIds } from "./repository";

// Deactivated accounts cannot sign in, so they are in no group.
async function readGroups(): Promise<Record<MessageGroup, string[]>> {
  const [active, access, stores] = await Promise.all([findActiveUserIds(), listAccess(), listStoreNames()]);
  const withPlan = (plan: Parameters<typeof idsWithPlan>[1]) => {
    const ids = new Set(idsWithPlan(access, plan));
    return active.filter((id) => ids.has(id));
  };

  return {
    all: active,
    trial: withPlan("trial"),
    trial_ending: withPlan("trial_ending"),
    active: withPlan("active"),
    expired: withPlan("expired"),
    no_store: active.filter((id) => !stores.has(id)),
  };
}

export async function countMessageGroups(): Promise<Record<MessageGroup, number>> {
  const groups = await readGroups();
  return Object.fromEntries(messageGroups.map((group) => [group, groups[group].length])) as Record<MessageGroup, number>;
}

async function findPicked(userIds: string[]): Promise<string[]> {
  const users = await findUsersByIds(userIds);
  return [...users.values()].filter((user) => !user.inactive).map((user) => user.id);
}

export async function sendMessage(input: unknown): Promise<SendMessageResult> {
  const parsed = sendMessageSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid_request" };
  }

  const message = parsed.data;
  const userIds = "group" in message ? (await readGroups())[message.group] : await findPicked(message.userIds);

  if (userIds.length === 0) {
    return { ok: false, code: "no_recipients" };
  }

  if (message.email && userIds.length > MAX_EMAILS) {
    return { ok: false, code: "too_many_emails" };
  }

  return { ok: true, sent: await sendAdminMessage(userIds, message.text, message.email) };
}
