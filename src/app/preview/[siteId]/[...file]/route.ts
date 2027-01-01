import { requireSession } from "@/features/auth/session";
import { getSite } from "@/features/site-creation/service";
import { readGeneratedFile } from "@/features/static-site-generator/read-generated-file";

export const dynamic = "force-dynamic";

function notFound(): Response {
  return new Response("Not found", { status: 404 });
}

// A plain file name only: an encoded "../" in a segment must not reach the pages.
function isThemeFile(file: string[]): boolean {
  return file.length === 2 && file[0] === "assets" && /^[\w-]+\.(css|js)$/.test(file[1]);
}

async function ownsSite(request: Request, siteId: string): Promise<boolean> {
  const user = await requireSession(request.headers);
  return user !== null && (await getSite(user.id, siteId)) !== null;
}

export async function GET(
  request: Request,
  context: RouteContext<"/preview/[siteId]/[...file]">,
) {
  const { siteId, file } = await context.params;

  // Theme files hold no customer data, and the sandboxed page (next.config.ts) loads them without cookies.
  if (!isThemeFile(file) && !(await ownsSite(request, siteId))) {
    return notFound();
  }

  const generatedFile = await readGeneratedFile(siteId, file);

  if (!generatedFile) {
    return notFound();
  }

  return new Response(generatedFile.content, {
    headers: {
      "Content-Type": generatedFile.contentType,
      "Cache-Control": "no-store",
    },
  });
}
