import { headers } from "next/headers";
import { redirect } from "@/shared/i18n/navigation";
import { adminErrorResponse } from "../responses";
import { hasValidAdminSession } from "./cookie";

export async function requireAdminPage(locale: string): Promise<void> {
  const cookieHeader = (await headers()).get("cookie");

  if (!(await hasValidAdminSession(cookieHeader))) {
    redirect({ href: "/admin/login", locale });
  }
}

// Returns the 401 response to send, or null when the request carries a valid admin session.
export async function requireAdminApi(request: Request): Promise<Response | null> {
  try {
    if (await hasValidAdminSession(request.headers.get("cookie"))) {
      return null;
    }
  } catch (error) {
    return adminErrorResponse(error, "Could not check the admin session.", "admin_session_failed");
  }

  return Response.json(
    { error: "Admin sign-in required.", code: "unauthorized" },
    { status: 401 },
  );
}
