import { requireAdminApi } from "@/features/admin/auth/guards";
import { openUserPaymentProof } from "@/features/admin/payments";
import { adminErrorResponse } from "@/features/admin/responses";
import { proofRedirect } from "@/features/uploads/responses";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: RouteContext<"/api/admin/payments/[id]/proof">) {
  const denied = await requireAdminApi(request);

  if (denied) {
    return denied;
  }

  try {
    return proofRedirect(await openUserPaymentProof((await context.params).id));
  } catch (error) {
    return adminErrorResponse(error, "Failed to open the screenshot.", "proof_failed");
  }
}
