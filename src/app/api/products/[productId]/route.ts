import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { productResultResponse } from "@/features/products/responses";
import { deleteProduct, updateProduct } from "@/features/products/service";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ productId: string }> };

export async function PUT(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const { productId } = await params;
    const result = await updateProduct(user.id, productId, await request.json());
    return productResultResponse(result, (product) => ({ product }));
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

    const { productId } = await params;
    const result = await deleteProduct(user.id, productId);
    return productResultResponse(result, () => ({ ok: true }));
  } catch (error) {
    return storeErrorResponse(error);
  }
}
