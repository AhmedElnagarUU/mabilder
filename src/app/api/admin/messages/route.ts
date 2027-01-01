import { requireAdminApi } from "@/features/admin/auth/guards";
import { sendMessage } from "@/features/admin/messages";
import { adminErrorResponse, sendMessageResponse } from "@/features/admin/responses";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await requireAdminApi(request);

  if (denied) {
    return denied;
  }

  try {
    return sendMessageResponse(await sendMessage(await request.json().catch(() => null)));
  } catch (error) {
    return adminErrorResponse(error, "Failed to send the message.", "send_failed");
  }
}
