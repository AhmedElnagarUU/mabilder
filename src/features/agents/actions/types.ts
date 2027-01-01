export const actionOutcomes = ["done", "partly", "refused"] as const;
export type ActionOutcome = (typeof actionOutcomes)[number];

// Changes one seller's agents may ask for in a minute. An agent that repeats itself stops here.
export const ACTIONS_PER_MINUTE = 60;
export const ACTION_LIST_LIMIT = 20;

export type NewAgentAction = {
  userId: string;
  tool: string;
  // What it was about: the name of a product or the store, or an order number. "" when there is none.
  subject: string;
  outcome: ActionOutcome;
  // Why it was refused, as the agent was told. Only the admin sees it, in English.
  reason: string;
};

export type AgentAction = Omit<NewAgentAction, "userId"> & { id: string; createdAt: string };
