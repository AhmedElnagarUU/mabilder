import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { designResultResponse } from "@/features/designs/responses";
import { listDrafts } from "@/features/designs/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    return designResultResponse(await listDrafts(user.id), (drafts) => ({ drafts }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
