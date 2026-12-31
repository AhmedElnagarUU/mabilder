import { answerAuthorizeRequest } from "@/features/agents/oauth/service";
import { approveSchema } from "@/features/agents/types";
import { requireSession, unauthorizedResponse } from "@/features/auth/session";
import { storeErrorResponse } from "@/features/stores/responses";

export const dynamic = "force-dynamic";

function invalidRequestResponse(): Response {
  return Response.json({ error: "Invalid request.", code: "invalid_request" }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    const user = await requireSession(request.headers);

    if (!user) {
      return unauthorizedResponse();
    }

    // Another site cannot send this content type without a preflight, which is never allowed here.
    if (!request.headers.get("content-type")?.startsWith("application/json")) {
      return invalidRequestResponse();
    }

    const parsed = approveSchema.safeParse(await request.json());
    const redirectTo = parsed.success
      ? await answerAuthorizeRequest(user.id, parsed.data.request, parsed.data.allow)
      : null;

    return redirectTo ? Response.json({ redirectTo }) : invalidRequestResponse();
  } catch (error) {
    return storeErrorResponse(error);
  }
}
