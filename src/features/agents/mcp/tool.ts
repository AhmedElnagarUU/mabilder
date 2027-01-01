import { z } from "zod";
import type { StoreIssue } from "../../stores/service";
import type { StoreCurrency } from "../../stores/types";
import { toMinorUnits, toSnakeCase } from "./convert";
import type { ToolResult } from "./protocol";

// A refusal the agent can act on: its message is shown to the agent.
export class ToolRefusal extends Error {}

type Hints = { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint?: boolean };

export type Tool = {
  definition: { name: string; description: string; inputSchema: object; annotations: Hints };
  run(userId: string, args: unknown): Promise<ToolResult>;
};

export function refusal(text: string): ToolResult {
  return { content: [{ type: "text", text }], isError: true };
}

function success(value: Record<string, unknown>): ToolResult {
  return { content: [{ type: "text", text: JSON.stringify(value) }], structuredContent: value };
}

export function describeIssues(issues: StoreIssue[]): string {
  // A design is sent with its own field names, so those are not rewritten.
  const name = (path: string) => (path.startsWith("design.") ? path : toSnakeCase(path));
  const list = issues.map((issue) => `${name(issue.path)}: ${issue.message}`).join("; ");
  return `Invalid arguments. ${list}. Correct them and call the tool again.`;
}

export function readPrice(value: number, currency: StoreCurrency, field: string): number {
  const amount = toMinorUnits(value, currency);

  if (amount === null) {
    throw new ToolRefusal(`${field} is not a valid ${currency} price. Use a number such as 250.5.`);
  }

  return amount;
}

export function defineTool<Schema extends z.ZodType>(tool: {
  name: string;
  description: string;
  schema: Schema;
  hints?: Hints;
  run: (userId: string, args: z.output<Schema>) => Promise<Record<string, unknown>>;
}): Tool {
  return {
    definition: {
      name: tool.name,
      description: tool.description,
      inputSchema: z.toJSONSchema(tool.schema, { io: "input" }),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false, ...tool.hints } as Hints,
    },
    async run(userId, args) {
      const parsed = tool.schema.safeParse(args);

      if (!parsed.success) {
        const issues = parsed.error.issues.map((issue) => ({
          path: issue.path.join(".") || "arguments",
          message: issue.message,
        }));
        return refusal(describeIssues(issues));
      }

      return success(await tool.run(userId, parsed.data));
    },
  };
}
