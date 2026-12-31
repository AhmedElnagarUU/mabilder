import { handleMcpRequest } from "@/features/agents/mcp/endpoint";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    return await handleMcpRequest(request);
  } catch (error) {
    return storeErrorResponse(error);
  }
}

function methodNotAllowed(): Response {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}

export { methodNotAllowed as GET, methodNotAllowed as DELETE };
