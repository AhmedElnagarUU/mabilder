import type { Access } from "../billing/types";
import type { PlanFilter, UserPlan } from "./types";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function matches(access: Access, plan: PlanFilter, now: Date): boolean {
  if (plan !== "trial_ending") {
    return access.state === plan;
  }

  return access.trialEndsAt !== undefined && access.trialEndsAt.getTime() - now.getTime() <= WEEK_MS;
}

export function idsWithPlan(accessByUser: Map<string, Access>, plan: PlanFilter, now: Date = new Date()): string[] {
  return [...accessByUser].filter(([, access]) => matches(access, plan, now)).map(([userId]) => userId);
}

export function toUserPlan(access: Access | undefined): UserPlan {
  const until = access?.trialEndsAt ?? access?.renewsAt;
  return { state: access?.state ?? "expired", until: until?.toISOString() ?? null };
}
