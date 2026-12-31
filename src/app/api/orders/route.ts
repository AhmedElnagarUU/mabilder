import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { listOrders } from "@/features/orders/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    return Response.json({ orders: await listOrders(user.id) });
  } catch (error) {
    return storeErrorResponse(error);
  }
}
