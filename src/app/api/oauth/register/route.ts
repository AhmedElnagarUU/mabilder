import { handleRegistration } from "@/features/agents/oauth/endpoints";
import { oauthFailure } from "@/features/agents/oauth/responses";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    return await handleRegistration(request);
  } catch (error) {
    return oauthFailure(error);
  }
}
