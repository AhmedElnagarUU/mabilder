import { deleteConnection, findConnections } from "./oauth/repository";
import type { AgentConnection } from "./types";

export function listConnections(userId: string): Promise<AgentConnection[]> {
  return findConnections(userId);
}

export function removeConnection(userId: string, id: string): Promise<boolean> {
  return deleteConnection(userId, id);
}
