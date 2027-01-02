import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { countNewOrders } from "@/features/orders/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

// Only the number on the menu, so that the menu can stay in place between pages.
export async function GET(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    return Response.json({ count: await countNewOrders(user.id) });
  } catch (error) {
    return storeErrorResponse(error);
  }
}
