import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { recordActivity } from "@/features/activity/service";
import type { ActivityType } from "@/features/activity/types";
import { notify } from "@/features/notifications/service";
import { connectToDatabase } from "@/shared/db/mongoose";
import { TRUSTED_PROXIES } from "@/shared/visitor-ip";
import { ACCOUNT_INACTIVE_CODE, isEmailInactive, savePasswordReset } from "./inactive";
import { sendResetEmail } from "./reset-email";

const authActivityTypes: Record<string, ActivityType> = {
  "/sign-up/email": "signed_up",
  "/sign-in/email": "signed_in",
};

// newSession exists only when the request created a session, so failed sign-ins are not recorded.
async function recordAuthActivity(ctx: {
  path: string;
  context: { newSession?: { user: { id: string; name: string } } | null };
}): Promise<void> {
  const type = authActivityTypes[ctx.path];
  const user = ctx.context.newSession?.user;

  if (!type || !user) {
    return;
  }

  await recordActivity({ userId: user.id, actorId: user.id, type });

  if (type === "signed_up") {
    await notify(user.id, "welcome", { name: user.name });
  }
}

async function refuseInactiveSignIn(ctx: {
  path: string;
  body?: { email?: unknown };
}): Promise<void> {
  const email = ctx.body?.email;

  if (ctx.path !== "/sign-in/email" || typeof email !== "string") {
    return;
  }

  if (await isEmailInactive(email)) {
    throw new APIError("FORBIDDEN", {
      message: "This account is deactivated.",
      code: ACCOUNT_INACTIVE_CODE,
    });
  }
}

async function createAuth() {
  const mongoose = await connectToDatabase();
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error("The database connection has no db handle.");
  }

  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    database: mongodbAdapter(db),
    emailAndPassword: {
      enabled: true,
      revokeSessionsOnPasswordReset: true,
      // Connected AI agents lose their access too (agents/oauth/service.ts).
      onPasswordReset: ({ user }) => savePasswordReset(user.id),
      // Not awaited: the time of the answer must not tell whether the account exists.
      sendResetPassword: async ({ user, url, token }) => {
        void sendResetEmail(user.email, url, token);
      },
    },
    // Without this, everyone behind Cloudflare shares one sign-in limit.
    advanced: { ipAddress: { trustedProxies: TRUSTED_PROXIES } },
    user: {
      additionalFields: {
        inactive: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    },
    hooks: {
      before: createAuthMiddleware(refuseInactiveSignIn),
      after: createAuthMiddleware(recordAuthActivity),
    },
  });
}

export type Auth = Awaited<ReturnType<typeof createAuth>>;

let authPromise: Promise<Auth> | null = null;

export function getAuth(): Promise<Auth> {
  if (!authPromise) {
    authPromise = createAuth().catch((error: unknown) => {
      authPromise = null;
      throw error;
    });
  }

  return authPromise;
}
