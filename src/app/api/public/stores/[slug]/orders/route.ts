import { readSubmissionBody, visitorIp } from "@/features/inquiries/request";
import { orderResultResponse } from "@/features/orders/responses";
import { placeOrder } from "@/features/orders/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const { body } = await readSubmissionBody(request);
    const result = await placeOrder(slug, body, visitorIp(request.headers));
    return orderResultResponse(result, (order) => ({ order }), 201);
  } catch (error) {
    return storeErrorResponse(error);
  }
}
