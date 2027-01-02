import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { storePageResultResponse } from "@/features/store-pages/responses";
import { createStorePage, getOwnerPages } from "@/features/store-pages/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const owned = await getOwnerPages(user.id);

    return owned ? Response.json({ pages: owned.pages }) : storePageResultResponse({ ok: false, code: "store_not_found" }, () => ({}));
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

    const result = await createStorePage(user.id, await request.json());
    return storePageResultResponse(result, (page) => ({ page }), 201);
  } catch (error) {
    return storeErrorResponse(error);
  }
}
