import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { designResultResponse } from "@/features/designs/responses";
import { applyDraft } from "@/features/designs/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ draftId: string }> };

export async function POST(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const { draftId } = await params;
    return designResultResponse(await applyDraft(user.id, draftId), ({ warnings }) => ({ ok: true, warnings }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
