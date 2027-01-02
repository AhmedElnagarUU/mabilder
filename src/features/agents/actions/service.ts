import type { ToolResult } from "../mcp/protocol";
import { countActions, findActions, insertAction } from "./repository";
import { ACTION_LIST_LIMIT, ACTIONS_PER_MINUTE, type ActionOutcome, type AgentAction } from "./types";

const MINUTE_MS = 60_000;
const MAX_TEXT = 200;

type Fields = Record<string, unknown>;

function fieldsOf(value: unknown): Fields {
  return typeof value === "object" && value !== null ? (value as Fields) : {};
}

// The name of what changed, from the answer or else from the question. Never anything about a customer.
function subjectOf(args: Fields, answer: Fields): string {
  const order = fieldsOf(answer.order).number;

  if (typeof order === "number") {
    return `#${order}`;
  }

  const names = [
    fieldsOf(answer.page).name, fieldsOf(answer.page).title, fieldsOf(answer.product).name, fieldsOf(answer.category).name, args.name, args.title,
    args.product_name, args.page_name, args.category_name, args.page_title, fieldsOf(answer.store).name,
  ];
  const name = names.find((value) => typeof value === "string") ?? "";
  return (name as string).slice(0, MAX_TEXT);
}

// A tool that works on many things at once lists the ones that failed.
function outcomeOf(result: ToolResult, answer: Fields): ActionOutcome {
  if (result.isError) {
    return "refused";
  }

  const photos = Array.isArray(answer.photos) ? answer.photos : [];
  const failed = Array.isArray(answer.failed) ? answer.failed : [];
  return failed.length > 0 || photos.some((photo) => fieldsOf(photo).saved === false) ? "partly" : "done";
}

// A lost line in the list must never turn a change that was made into an error.
export async function recordAction(userId: string, tool: string, args: unknown, result: ToolResult): Promise<void> {
  const answer = fieldsOf(result.structuredContent);

  try {
    await insertAction({
      userId,
      tool,
      subject: subjectOf(fieldsOf(args), answer),
      outcome: outcomeOf(result, answer),
      reason: result.isError ? (result.content[0]?.text ?? "").slice(0, MAX_TEXT) : "",
    });
  } catch (error) {
    console.error("Failed to record an agent action.", error);
  }
}

export async function hasTooManyActions(userId: string): Promise<boolean> {
  return (await countActions(userId, new Date(Date.now() - MINUTE_MS))) >= ACTIONS_PER_MINUTE;
}

export function listActions(userId: string): Promise<AgentAction[]> {
  return findActions(userId, ACTION_LIST_LIMIT);
}
