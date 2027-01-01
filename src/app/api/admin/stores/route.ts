import { requireAdminApi } from "@/features/admin/auth/guards";
import { adminErrorResponse } from "@/features/admin/responses";
import { listAdminStores } from "@/features/admin/stores";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireAdminApi(request);

  if (denied) {
    return denied;
  }

  try {
    return Response.json(await listAdminStores(Object.fromEntries(new URL(request.url).searchParams)));
  } catch (error) {
    return adminErrorResponse(error, "Failed to load the stores.", "load_failed");
  }
}
