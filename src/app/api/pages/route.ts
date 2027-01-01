import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { pageResultResponse } from "@/features/landing-pages/responses";
import { createPage, listPages } from "@/features/landing-pages/service";
import { MAX_PAGES } from "@/features/landing-pages/types";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    return Response.json({ pages: await listPages(user.id), limit: MAX_PAGES });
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

    const result = await createPage(user.id, await request.json());
    return pageResultResponse(result, (page) => ({ page }), 201);
  } catch (error) {
    return storeErrorResponse(error);
  }
}
