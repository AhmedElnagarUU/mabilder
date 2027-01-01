export function proofRedirect(url: string | null): Response {
  return url
    ? new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } })
    : Response.json({ error: "Screenshot not found.", code: "not_found" }, { status: 404 });
}
