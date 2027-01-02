import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { categoryResultResponse } from "@/features/categories/responses";
import { createCategory, getOwnerCategories } from "@/features/categories/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const owned = await getOwnerCategories(user.id);

    return owned
      ? Response.json({ categories: owned.categories })
      : categoryResultResponse({ ok: false, code: "store_not_found" }, () => ({}));
  } catch (error) {
    return storeErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const result = await createCategory(user.id, await request.json());
    return categoryResultResponse(result, (category) => ({ category }), 201);
  } catch (error) {
    return storeErrorResponse(error);
  }
}
