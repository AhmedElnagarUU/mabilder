import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { pageResultResponse } from "@/features/landing-pages/responses";
import { deletePage, getPage, updatePage } from "@/features/landing-pages/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const { id } = await params;
    const page = await getPage(user.id, id);
    return pageResultResponse(page ? { ok: true, value: page } : { ok: false, code: "page_not_found" }, (value) => ({ page: value }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const { id } = await params;
    const result = await updatePage(user.id, id, await request.json());
    return pageResultResponse(result, (page) => ({ page }));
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

    const { id } = await params;
    const result = await deletePage(user.id, id);
    return pageResultResponse(result, () => ({ ok: true }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
