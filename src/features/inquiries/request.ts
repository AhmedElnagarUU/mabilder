import { readBytes, readJson } from "../../shared/http/read-body";

export type SubmissionBody = { body: unknown; fromForm: boolean };

// A quote is a few short fields; anything bigger is not a real visitor request.
const MAX_BODY_BYTES = 16_000;

// JSON from site.js, or a normal form post (no JavaScript). A bad body throws SyntaxError (400).
export async function readSubmissionBody(request: Request): Promise<SubmissionBody> {
  const type = request.headers.get("content-type") ?? "";

  if (type.includes("application/json")) {
    return { body: await readJson(request, MAX_BODY_BYTES), fromForm: false };
  }

  if (!type.includes("application/x-www-form-urlencoded") && !type.includes("multipart/form-data")) {
    throw new SyntaxError("Unsupported content type.");
  }

  const bytes = await readBytes(request, MAX_BODY_BYTES);
  const form = await new Response(bytes, { headers: { "content-type": type } }).formData();
  const fields = [...form.entries()].filter(
    (entry): entry is [string, string] => typeof entry[1] === "string",
  );

  return { body: Object.fromEntries(fields), fromForm: true };
}
