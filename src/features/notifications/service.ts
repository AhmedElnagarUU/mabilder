import { dispatchQueuedEmails } from "./dispatch";
import {
  countUnread,
  findNotifications,
  findRecipient,
  findRecipients,
  insertAdminEmail,
  insertNotificationWithEmail,
  insertNotifications,
  markRead,
} from "./repository";
import {
  parseParams,
  type NotificationList,
  type NotificationParams,
  type NotificationRecipient,
  type NotificationType,
} from "./types";

const LIST_LIMIT = 20;

function dispatchInBackground(): void {
  void dispatchQueuedEmails().catch((error: unknown) => {
    console.error("Failed to send queued emails.", error);
  });
}

async function store<T extends NotificationType>(
  recipient: NotificationRecipient,
  type: T,
  params: NotificationParams[T],
): Promise<void> {
  await insertNotificationWithEmail(recipient, type, parseParams(type, params), new Date());
}

// A notification must never break the action that caused it: failures are logged, not thrown.
export async function notify<T extends NotificationType>(
  userId: string,
  type: T,
  params: NotificationParams[T],
): Promise<void> {
  try {
    const recipient = await findRecipient(userId);

    if (!recipient) {
      console.error("Cannot notify: the user has no email address.");
      return;
    }

    await store(recipient, type, params);
    dispatchInBackground();
  } catch (error) {
    console.error("Failed to create a notification.", error);
  }
}

// Unlike notify, a failure is thrown: the admin must know that nothing was sent. Returns how many people got it.
export async function sendAdminMessage(userIds: string[], text: string, withEmail: boolean): Promise<number> {
  const params = parseParams("admin_message", { text });
  const recipients = await findRecipients(userIds);

  if (recipients.length === 0) {
    return 0;
  }

  await insertNotifications(recipients, "admin_message", params, withEmail, new Date());

  if (withEmail) {
    dispatchInBackground();
  }

  return recipients.length;
}

export async function notifyAdmins<T extends NotificationType>(
  type: T,
  params: NotificationParams[T],
): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim();

  if (!adminEmail) {
    return;
  }

  try {
    await insertAdminEmail(adminEmail, type, parseParams(type, params), new Date());
    dispatchInBackground();
  } catch (error) {
    console.error("Failed to notify the admins.", error);
  }
}

export async function listNotifications(userId: string): Promise<NotificationList> {
  const [items, unreadCount] = await Promise.all([
    findNotifications(userId, LIST_LIMIT),
    countUnread(userId),
  ]);

  return { items, unreadCount };
}

export async function markNotificationsRead(
  userId: string,
  ids: string[] | undefined,
): Promise<void> {
  await markRead(userId, ids, new Date());
}
