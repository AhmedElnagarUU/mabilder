import { requireSession } from "@/features/auth/session";
import {
  readTemplateAsset,
  renderOwnerTemplatePreview,
  type OwnerPreviewFile,
} from "@/features/site-editor/template-preview";

export const dynamic = "force-dynamic";

function notFound(): Response {
  return new Response("Not found", { status: 404 });
}

async function renderForOwner(
  request: Request,
  siteId: string,
  templateId: string,
  file: string[] | undefined,
): Promise<OwnerPreviewFile | null> {
  const user = await requireSession(request.headers);
  return user ? renderOwnerTemplatePreview(user.id, siteId, templateId, file) : null;
}

export async function GET(
  request: Request,
  context: RouteContext<"/api/sites/[siteId]/template-preview/[templateId]/[[...file]]">,
) {
  const { siteId, templateId, file } = await context.params;
  const preview =
    (await readTemplateAsset(templateId, file)) ??
    (await renderForOwner(request, siteId, templateId, file));

  if (!preview) {
    return notFound();
  }

  return new Response(preview.content, {
    headers: { "Content-Type": preview.contentType, "Cache-Control": "no-store" },
  });
}
