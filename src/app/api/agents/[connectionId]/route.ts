import { removeConnection } from "@/features/agents/connections";
import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ connectionId: string }> };

export async function DELETE(request: Request, { params }: Context) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    const { connectionId } = await params;

    if (!(await removeConnection(user.id, connectionId))) {
      return Response.json({ error: "Connection not found.", code: "connection_not_found" }, { status: 404 });
    }

    return Response.json({ ok: true });
  } catch (error) {
    return storeErrorResponse(error);
  }
}
