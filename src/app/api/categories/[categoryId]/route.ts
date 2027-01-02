import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { categoryResultResponse } from "@/features/categories/responses";
import { deleteCategory, updateCategory } from "@/features/categories/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ categoryId: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const result = await updateCategory(user.id, (await params).categoryId, await request.json());
    return categoryResultResponse(result, (category) => ({ category }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const result = await deleteCategory(user.id, (await params).categoryId);
    return categoryResultResponse(result, () => ({ ok: true }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
