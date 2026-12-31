import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { productResultResponse } from "@/features/products/responses";
import { createProduct, getOwnerProducts } from "@/features/products/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const owned = await getOwnerProducts(user.id);

    if (!owned) {
      return productResultResponse({ ok: false, code: "store_not_found" }, () => ({}));
    }

    return Response.json({ products: owned.products });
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

    const result = await createProduct(user.id, await request.json());
    return productResultResponse(result, (product) => ({ product }), 201);
  } catch (error) {
    return storeErrorResponse(error);
  }
}
