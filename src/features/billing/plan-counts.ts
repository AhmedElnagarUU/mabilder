import { getAccess } from "./access";
import { findAllSubscriptions, findAllUserCreatedAt } from "./repository";
import type { Access, AccessState } from "./types";

export type PlanCounts = Record<AccessState, number>;

// The plan of every account, by user id.
export async function listAccess(now: Date = new Date()): Promise<Map<string, Access>> {
  const [createdAtByUser, subscriptions] = await Promise.all([
    findAllUserCreatedAt(),
    findAllSubscriptions(),
  ]);

  return new Map(
    [...createdAtByUser].map(([userId, createdAt]) => [
      userId,
      getAccess({ createdAt }, subscriptions.get(userId) ?? null, now),
    ]),
  );
}

export function countPlans(accessByUser: Map<string, Access>): PlanCounts {
  const counts: PlanCounts = { trial: 0, active: 0, expired: 0 };

  for (const access of accessByUser.values()) {
    counts[access.state] += 1;
  }

  return counts;
}
