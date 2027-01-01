import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { designResultResponse } from "@/features/designs/responses";
import { applyTheme } from "@/features/designs/themes";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    return designResultResponse(await applyTheme(user.id, await request.json()), (applied) => applied);
  } catch (error) {
    return storeErrorResponse(error);
  }
}
