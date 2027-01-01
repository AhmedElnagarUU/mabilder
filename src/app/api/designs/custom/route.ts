import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { publishCustomize } from "@/features/designs/customize";
import { designResultResponse } from "@/features/designs/responses";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    return designResultResponse(await publishCustomize(user.id, await request.json()), (startedFrom) => ({ startedFrom }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
