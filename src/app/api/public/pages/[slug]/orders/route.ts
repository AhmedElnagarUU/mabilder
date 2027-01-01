import { readSubmissionBody } from "@/features/orders/request";
import { orderResultResponse } from "@/features/orders/responses";
import { placePageOrder } from "@/features/orders/service";
import { storeErrorResponse } from "@/features/stores/responses";
import { visitorIp } from "@/shared/visitor-ip";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const { body } = await readSubmissionBody(request);
    const result = await placePageOrder(slug, body, visitorIp(request.headers));
    return orderResultResponse(result, (order) => ({ order }), 201);
  } catch (error) {
    return storeErrorResponse(error);
  }
}
