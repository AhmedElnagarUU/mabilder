import { cache } from "react";
import { findPasswordResetAt } from "../auth/inactive";
import { deleteConnection, findConnections } from "./oauth/repository";
import type { AgentConnection } from "./types";

// Read once per page, however many parts of the page ask for it.
export const listConnections = cache(async (userId: string): Promise<AgentConnection[]> =>
  findConnections(userId, (await findPasswordResetAt(userId)) ?? new Date(0)),
);

// Only for the gold link: a page must still open when this cannot be read.
export async function hasConnection(userId: string): Promise<boolean> {
  try {
    return (await listConnections(userId)).length > 0;
  } catch (error) {
    console.error(error);
    return false;
  }
}

export function removeConnection(userId: string, id: string): Promise<boolean> {
  return deleteConnection(userId, id);
}
