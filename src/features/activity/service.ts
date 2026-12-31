import {
  findRecentActivity,
  insertActivity,
  setLastActiveIfStale,
} from "./repository";
import {
  activityEventSchema,
  type ActivityEventInput,
  type ActivityItem,
} from "./types";

const LAST_ACTIVE_INTERVAL_MS = 5 * 60 * 1000;

// Activity must never break the action that caused it: failures are logged, not thrown.
export async function recordActivity(event: ActivityEventInput): Promise<void> {
  try {
    await insertActivity(activityEventSchema.parse(event));
  } catch (error) {
    console.error("Failed to record activity.", error);
  }
}

export async function listRecentActivity(
  userId: string,
  limit: number,
): Promise<ActivityItem[]> {
  return findRecentActivity(userId, limit);
}

export async function touchLastActive(userId: string): Promise<void> {
  try {
    const now = new Date();
    const staleBefore = new Date(now.getTime() - LAST_ACTIVE_INTERVAL_MS);
    await setLastActiveIfStale(userId, now, staleBefore);
  } catch (error) {
    console.error("Failed to update the last active time.", error);
  }
}
