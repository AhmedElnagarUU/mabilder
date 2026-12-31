import { consoleEmailProvider } from "./console";
import { noEmailProvider } from "./none";
import type { EmailProvider } from "./provider";
import { createResendProvider } from "./resend";

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

function resendFromEnv(): EmailProvider {
  const apiKey = process.env.RESEND_API_KEY;
  // "docker run --env-file" keeps the quotes that compose removes.
  const from = process.env.EMAIL_FROM?.replace(/^"(.*)"$/, "$1");

  if (!apiKey || !from) {
    throw new Error("EMAIL_TRANSPORT=resend needs RESEND_API_KEY and EMAIL_FROM.");
  }

  return createResendProvider(apiKey, from);
}

export function getEmailProvider(): EmailProvider {
  const name = process.env.EMAIL_TRANSPORT || (isProduction() ? "none" : "console");

  if (name === "resend") {
    return resendFromEnv();
  }

  if (name === "none") {
    return noEmailProvider;
  }

  // Printing would leave customer addresses in the server's logs.
  if (name === "console" && !isProduction()) {
    return consoleEmailProvider;
  }

  throw new Error(`EMAIL_TRANSPORT "${name}" cannot be used here. Use "resend" or "none"; "console" is for development only.`);
}

// False when email is switched off (also what an empty EMAIL_TRANSPORT means in production) or set up wrongly.
export function canSendEmail(): boolean {
  try {
    return getEmailProvider() !== noEmailProvider;
  } catch (error) {
    console.error(error);
    return false;
  }
}
