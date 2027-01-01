import type { DesignResult } from "./service";

const failures = {
  store_not_found: [404, "Store not found."],
  draft_not_found: [404, "Design not found."],
  guide_required: [403, "Read the design guide first."],
  too_many_changes: [422, "Too many changes in one step."],
  design_rejected: [422, "This design does not fit the store any more."],
  invalid_request: [400, "Invalid request."],
} as const;

export function designResultResponse<Value>(result: DesignResult<Value>, toBody: (value: Value) => object): Response {
  if (result.ok) {
    return Response.json(toBody(result.value));
  }

  const [status, error] = failures[result.code];
  const details = result.code === "design_rejected" ? { issues: result.issues } : {};

  return Response.json({ error, code: result.code, ...details }, { status });
}
