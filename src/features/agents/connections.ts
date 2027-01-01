import { findPasswordResetAt } from "../auth/inactive";
import { deleteConnection, findConnections } from "./oauth/repository";
import type { AgentConnection } from "./types";

export async function listConnections(userId: string): Promise<AgentConnection[]> {
  return findConnections(userId, (await findPasswordResetAt(userId)) ?? new Date(0));
}

export function removeConnection(userId: string, id: string): Promise<boolean> {
  return deleteConnection(userId, id);
}
