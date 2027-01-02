import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { categoryResultResponse } from "@/features/categories/responses";
import { orderCategories } from "@/features/categories/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const result = await orderCategories(user.id, await request.json());
    return categoryResultResponse(result, () => ({ ok: true }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
