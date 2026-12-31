import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { saveCustomize } from "@/features/designs/customize";
import { designResultResponse } from "@/features/designs/responses";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    return designResultResponse(await saveCustomize(user.id, await request.json()), (draft) => ({ draft }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
