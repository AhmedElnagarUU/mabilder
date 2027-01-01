import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { billingErrorResponse } from "@/features/billing/errors";
import { proofRedirect } from "@/features/uploads/responses";
import { openProof } from "@/features/uploads/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: RouteContext<"/api/billing/payments/proofs/[file]">) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    return proofRedirect(await openProof(user.id, (await context.params).file));
  } catch (error) {
    return billingErrorResponse(error, "Failed to open the screenshot.", "proof_failed");
  }
}
