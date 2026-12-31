import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { hasActiveProducts } from "@/features/products/service";
import { storeErrorResponse, storeResultResponse } from "@/features/stores/responses";
import { createStore, getOwnerStore, updateStore } from "@/features/stores/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const store = await getOwnerStore(user.id);

    if (!store) {
      return storeResultResponse({ ok: false, code: "store_not_found" }, () => ({}));
    }

    return Response.json({ store });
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

    const result = await createStore(user.id, await request.json());
    return storeResultResponse(result, (store) => ({ store }), 201);
  } catch (error) {
    return storeErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const result = await updateStore(user.id, await request.json(), hasActiveProducts);
    return storeResultResponse(result, (store) => ({ store }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
