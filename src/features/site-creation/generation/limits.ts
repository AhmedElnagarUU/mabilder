// A generation makes many AI calls and costs the customer no credits, so retries are capped.
export const MAX_GENERATIONS_PER_DAY = 5;
// Longer than the route's maxDuration: after this a "generating" site is a crashed run.
export const GENERATION_STALE_MS = 10 * 60 * 1000;

export type GenerationRefusal = "generation_limit" | "generation_running";

export class GenerationRefusedError extends Error {
  constructor(readonly code: GenerationRefusal) {
    super(`Generation refused: ${code}.`);
  }
}

const refusals: Record<GenerationRefusal, { status: number; error: string }> = {
  generation_limit: { status: 429, error: "Too many generations today. Try again tomorrow." },
  generation_running: { status: 409, error: "This website is already being written." },
};

export function generationRefusedResponse(error: unknown): Response | null {
  if (!(error instanceof GenerationRefusedError)) {
    return null;
  }

  const { status, error: message } = refusals[error.code];
  return Response.json({ error: message, code: error.code }, { status });
}
