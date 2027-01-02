import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { storePageResultResponse } from "@/features/store-pages/responses";
import { changeStorePage, deleteStorePage } from "@/features/store-pages/service";
import { storeErrorResponse } from "@/features/stores/responses";
import { readSlug } from "@/shared/slug";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const result = await changeStorePage(user.id, readSlug((await params).slug), await request.json());
    return storePageResultResponse(result, (page) => ({ page }));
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

    const result = await deleteStorePage(user.id, readSlug((await params).slug));
    return storePageResultResponse(result, () => ({ ok: true }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
