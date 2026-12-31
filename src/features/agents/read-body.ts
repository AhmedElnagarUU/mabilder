// The declared length can be missing or wrong, so the bytes are counted while they are read.
export async function readLimitedText(request: Request, maxBytes: number): Promise<string | null> {
  const reader = request.body?.getReader();

  if (Number(request.headers.get("content-length")) > maxBytes) {
    return null;
  }

  const chunks: Uint8Array[] = [];
  let size = 0;

  while (reader) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    size += value.byteLength;

    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }

    chunks.push(value);
  }

  return Buffer.concat(chunks).toString("utf8");
}
