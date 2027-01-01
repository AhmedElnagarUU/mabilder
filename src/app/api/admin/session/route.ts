import { ADMIN_LOGIN_DISABLED_MESSAGE } from "@/features/admin/auth/config";
import { buildClearedCookie, buildSessionCookie, endAdminSession } from "@/features/admin/auth/cookie";
import { loginAdmin, type LoginResult } from "@/features/admin/auth/login";
import { adminErrorResponse } from "@/features/admin/responses";
import { clientIp } from "@/shared/http/client-ip";
import { readJson } from "@/shared/http/read-body";

export const dynamic = "force-dynamic";

const MAX_LOGIN_BYTES = 4_000;

const failures = {
  login_disabled: { status: 503, error: ADMIN_LOGIN_DISABLED_MESSAGE },
  invalid_request: { status: 400, error: "Enter the admin email and password." },
  too_many_attempts: { status: 429, error: "Too many failed attempts. Try again later." },
  invalid_credentials: { status: 401, error: "The email or password is incorrect." },
} as const;

function logLogin(result: LoginResult, ip: string): void {
  if (result.ok) {
    console.info("[security] admin signed in", { ip });
  } else if (result.code === "invalid_credentials" || result.code === "too_many_attempts") {
    console.warn("[security] failed admin sign-in", { ip, code: result.code });
  }
}

function toResponse(result: LoginResult): Response {
  if (result.ok) {
    return Response.json(
      { ok: true },
      { headers: { "Set-Cookie": buildSessionCookie(result.token, result.maxAgeSeconds) } },
    );
  }

  const failure = failures[result.code];
  return Response.json(
    { error: failure.error, code: result.code },
    { status: failure.status },
  );
}

export async function POST(request: Request) {
  const body = await readJson(request, MAX_LOGIN_BYTES).catch(() => null);
  const ip = clientIp(request.headers);
  const result = loginAdmin(body, ip);

  logLogin(result, ip);
  return toResponse(result);
}

// The cookie is cleared even when the session could not be ended on the server.
export async function DELETE(request: Request) {
  const response = await endAdminSession(request.headers.get("cookie")).then(
    () => Response.json({ ok: true }),
    (error: unknown) => adminErrorResponse(error, "Could not end the admin session.", "sign_out_failed"),
  );

  response.headers.set("Set-Cookie", buildClearedCookie());
  return response;
}
