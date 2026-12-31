import { getEmailProvider } from "../notifications/email/index";
import { appUrl, renderResetEmail } from "../notifications/templates";
import { toNotificationLocale, type NotificationLocale } from "../notifications/types";

// better-auth puts the page the visitor came from ("/ar/reset-password") into its own link.
export function resetLocale(authUrl: string): NotificationLocale {
  const page = new URL(authUrl).searchParams.get("callbackURL") ?? "";
  return toNotificationLocale(page.split("/")[1]);
}

export async function sendResetEmail(to: string, authUrl: string, token: string): Promise<void> {
  try {
    const locale = resetLocale(authUrl);
    const link = appUrl(locale, `/reset-password?token=${encodeURIComponent(token)}`);
    await getEmailProvider().send({ to, ...renderResetEmail(locale, link) });
  } catch (error) {
    console.error("Failed to send a password reset email.", error);
  }
}
