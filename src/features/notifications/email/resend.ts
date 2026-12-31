import { Resend } from "resend";
import type { EmailProvider } from "./provider";

export function createResendProvider(apiKey: string, from: string): EmailProvider {
  const resend = new Resend(apiKey);

  return {
    async send({ to, subject, text, html }) {
      const { error } = await resend.emails.send({ from, to, subject, text, html });

      // Resend reports a refusal instead of throwing; the queue retries what throws.
      if (error) {
        throw new Error(`Resend: ${error.name}: ${error.message}`);
      }
    },
  };
}
