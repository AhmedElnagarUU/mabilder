import { authorizationServerMetadata } from "@/features/agents/oauth/responses";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(authorizationServerMetadata());
}
