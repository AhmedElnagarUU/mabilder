import { requireAdminApi } from "@/features/admin/auth/guards";
import { adminErrorResponse, storeChangeResponse } from "@/features/admin/responses";
import { closeStore } from "@/features/admin/stores";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: RouteContext<"/api/admin/stores/[id]/close">) {
  const denied = await requireAdminApi(request);

  if (denied) {
    return denied;
  }

  try {
    const { id } = await context.params;
    return storeChangeResponse(await closeStore(id, await request.json().catch(() => null)));
  } catch (error) {
    return adminErrorResponse(error, "Failed to change the store.", "store_change_failed");
  }
}
