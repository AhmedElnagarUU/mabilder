import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { pageResultResponse } from "@/features/landing-pages/responses";
import { undoPage } from "@/features/landing-pages/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const { id } = await params;
    const result = await undoPage(user.id, id);
    return pageResultResponse(result, (page) => ({ page }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
