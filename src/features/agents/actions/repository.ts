import { connectToDatabase } from "../../../shared/db/mongoose";
import { AgentActionModel, type AgentActionDocument } from "./model";
import type { AgentAction, NewAgentAction } from "./types";

type LeanAction = AgentActionDocument & { _id: { toString(): string } };

export async function insertAction(action: NewAgentAction): Promise<void> {
  await connectToDatabase();
  await AgentActionModel.create(action);
}

export async function countActions(userId: string, since: Date): Promise<number> {
  await connectToDatabase();
  return AgentActionModel.countDocuments({ userId, createdAt: { $gte: since } });
}

export async function findActions(userId: string, limit: number): Promise<AgentAction[]> {
  await connectToDatabase();
  const actions = await AgentActionModel.find({ userId }).sort({ createdAt: -1, _id: -1 }).limit(limit).lean<LeanAction[]>();

  return actions.map(({ _id, tool, subject, outcome, reason, createdAt }) => ({
    id: _id.toString(),
    tool,
    subject,
    outcome,
    reason,
    createdAt: createdAt.toISOString(),
  }));
}
