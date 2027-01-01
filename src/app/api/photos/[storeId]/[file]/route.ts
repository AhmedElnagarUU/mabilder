import { openOwnPhoto } from "@/features/uploads/service";

export const dynamic = "force-dynamic";

// Read by Next's image tool, which makes the smaller sizes of a store photo.
export async function GET(_request: Request, { params }: { params: Promise<{ storeId: string; file: string }> }) {
  const { storeId, file } = await params;
  const photo = await openOwnPhoto(storeId, file);

  if (!photo) {
    return Response.json({ error: "Photo not found.", code: "not_found" }, { status: 404 });
  }

  if (!photo.body) {
    return Response.redirect(photo.publicUrl);
  }

  // A photo's name is never used again for another photo.
  return new Response(photo.body, {
    headers: { "content-type": photo.contentType, "cache-control": "public, max-age=31536000, immutable" },
  });
}
