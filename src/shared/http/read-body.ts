// A full website in two languages is far below this.
const MAX_JSON_BYTES = 2_000_000;

// A SyntaxError, so routes answer 400 as they do for any unreadable body.
export class BodyTooLargeError extends SyntaxError {
  constructor() {
    super("Body too large.");
  }
}

// Counts the bytes while reading: Content-Length can be missing (chunked) and is not trusted.
export async function readBytes(request: Request, maxBytes: number): Promise<Uint8Array<ArrayBuffer>> {
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  for (let part = await reader?.read(); part?.value; part = await reader?.read()) {
    total += part.value.byteLength;

    if (total > maxBytes) {
      await reader?.cancel();
      throw new BodyTooLargeError();
    }

    chunks.push(part.value);
  }

  return new Uint8Array(Buffer.concat(chunks));
}

export async function readText(request: Request, maxBytes: number = MAX_JSON_BYTES): Promise<string> {
  return new TextDecoder().decode(await readBytes(request, maxBytes));
}

export async function readJson(request: Request, maxBytes: number = MAX_JSON_BYTES): Promise<unknown> {
  return JSON.parse(await readText(request, maxBytes));
}

export function unreadableBodyResponse(error: unknown): Response | null {
  return error instanceof SyntaxError
    ? Response.json({ error: "Invalid request.", code: "invalid_request" }, { status: 400 })
    : null;
}
