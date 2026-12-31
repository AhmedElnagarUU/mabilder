import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { orderResultResponse } from "@/features/orders/responses";
import { updateOrderStatus } from "@/features/orders/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ orderId: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const { orderId } = await params;
    const result = await updateOrderStatus(user.id, orderId, await request.json());
    return orderResultResponse(result, (order) => ({ order }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
