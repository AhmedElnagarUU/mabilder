import { listRecentActivity, recordActivity } from "../activity/service";
import { listActions } from "../agents/actions/service";
import {
  countFeedbackWithStatus,
  listFeedback,
  listFeedbackForUser,
  replyToFeedback,
  setFeedbackStatus,
} from "../feedback/service";
import type { FeedbackListQuery, FeedbackStatus } from "../feedback/types";
import { changeUserPlan, type PlanChangeResult } from "../billing/manual-plan";
import { listPayments, getPendingPaymentCount } from "../billing/payments/service";
import { countPlans, listAccess } from "../billing/plan-counts";
import { getUserAccess } from "../billing/user-access";
import { countOrdersSince } from "../orders/service";
import { countAllProducts } from "../products/service";
import { countStores, listStoreNames } from "../stores/directory";
import { idsWithPlan, toUserPlan } from "./plans";
import {
  countMatchingUsers,
  countUsers,
  deleteUserSessions,
  findUser,
  findUsers,
  setInactiveFlag,
} from "./repository";
import {
  ADMIN_ACTOR_ID,
  USERS_PAGE_SIZE,
  userListQuerySchema,
  type AccountChangeResult,
  type AdminTasks,
  type NavCounts,
  type OverviewStats,
  type UserDetail,
  type UserListPage,
} from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVITY_LIMIT = 50;

function activeSince(now: Date, days: number): Record<string, unknown> {
  return { lastActiveAt: { $gte: new Date(now.getTime() - days * DAY_MS) } };
}

export async function getOverview(now: Date = new Date()): Promise<OverviewStats> {
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS);
  const [
    totalUsers,
    activeToday,
    active7Days,
    active30Days,
    newSignUps7Days,
    inactiveUsers,
    access,
    newStores7Days,
    openStores,
    notOpenStores,
    closedStores,
    products,
    orders7Days,
  ] = await Promise.all([
    countUsers({}),
    countUsers(activeSince(now, 1)),
    countUsers(activeSince(now, 7)),
    countUsers(activeSince(now, 30)),
    countUsers({ createdAt: { $gte: weekAgo } }),
    countUsers({ inactive: true }),
    listAccess(now),
    countStores({ createdSince: weekAgo }),
    countStores({ state: "open" }),
    countStores({ state: "not_open" }),
    countStores({ state: "closed" }),
    countAllProducts(),
    countOrdersSince(weekAgo),
  ]);
  const plans = countPlans(access);

  return {
    totalUsers,
    activeToday,
    active7Days,
    active30Days,
    newSignUps7Days,
    inactiveUsers,
    trialUsers: plans.trial,
    proUsers: plans.active,
    expiredUsers: plans.expired,
    stores: openStores + notOpenStores + closedStores,
    newStores7Days,
    openStores,
    notOpenStores,
    closedStores,
    products,
    orders7Days,
  };
}

export async function getTasks(now: Date = new Date()): Promise<AdminTasks> {
  const [paymentCount, payments, messages, access] = await Promise.all([
    getPendingPaymentCount(),
    listPayments({ status: "pending" }),
    listFeedback({ status: "new", page: 1 }),
    listAccess(now),
  ]);
  const ending = idsWithPlan(access, "trial_ending", now);
  const endDates = ending.flatMap((id) => access.get(id)?.trialEndsAt?.toISOString() ?? []).sort();
  const latest = messages.items[0];

  return {
    payments: { count: paymentCount, oldestAt: payments[0]?.createdAt ?? null },
    messages: { count: messages.total, latestFrom: latest ? latest.userName || latest.userEmail : null },
    trialsEnding: { count: ending.length, firstEndsAt: endDates[0] ?? null },
  };
}

// The menu numbers are a hint: a page must still open when they cannot be read.
export async function getNavCounts(): Promise<NavCounts> {
  try {
    const [payments, messages] = await Promise.all([getPendingPaymentCount(), countFeedbackWithStatus("new")]);
    return { payments, messages };
  } catch (error) {
    console.error(error);
    return { payments: 0, messages: 0 };
  }
}

export async function listUsers(queryInput: unknown): Promise<UserListPage> {
  const query = userListQuerySchema.parse(queryInput ?? {});
  const access = await listAccess();
  const ids = query.plan && idsWithPlan(access, query.plan);
  const [total, users] = await Promise.all([
    countMatchingUsers(query, ids),
    findUsers(query, ids, (query.page - 1) * USERS_PAGE_SIZE, USERS_PAGE_SIZE),
  ]);
  const stores = await listStoreNames(users.map((user) => user.id));

  return {
    items: users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      inactive: user.inactive,
      plan: toUserPlan(access.get(user.id)),
      store: stores.get(user.id) ?? null,
      lastActiveAt: user.lastActiveAt,
      createdAt: user.createdAt,
    })),
    total,
    page: query.page,
    pageSize: USERS_PAGE_SIZE,
    pageCount: Math.max(1, Math.ceil(total / USERS_PAGE_SIZE)),
  };
}

export async function getUserDetail(userId: string): Promise<UserDetail | null> {
  const user = await findUser(userId);

  if (!user) {
    return null;
  }

  const [stores, activity, agentActions, feedback, access] = await Promise.all([
    listStoreNames([user.id]),
    listRecentActivity(user.id, ACTIVITY_LIMIT),
    listActions(user.id),
    listFeedbackForUser(user.id),
    getUserAccess(user.id),
  ]);

  return {
    user,
    plan: toUserPlan(access),
    store: stores.get(user.id) ?? null,
    activity,
    agentActions,
    feedback,
  };
}

export function listFeedbackInbox(query: FeedbackListQuery) {
  return listFeedback(query);
}

export function changeFeedbackStatus(id: string, status: FeedbackStatus) {
  return setFeedbackStatus(id, status);
}

export function replyFeedback(id: string, reply: string) {
  return replyToFeedback(ADMIN_ACTOR_ID, id, reply);
}

export async function deactivateUser(userId: string): Promise<AccountChangeResult> {
  if (!(await findUser(userId))) {
    return "not_found";
  }

  const changed = await setInactiveFlag(userId, true);
  await deleteUserSessions(userId);

  if (changed) {
    await recordActivity({ userId, actorId: ADMIN_ACTOR_ID, type: "account_deactivated" });
  }

  return "ok";
}

export async function activateUser(userId: string): Promise<AccountChangeResult> {
  if (!(await findUser(userId))) {
    return "not_found";
  }

  const changed = await setInactiveFlag(userId, false);

  if (changed) {
    await recordActivity({ userId, actorId: ADMIN_ACTOR_ID, type: "account_activated" });
  }

  return "ok";
}

export function changePlan(userId: string, input: unknown): Promise<PlanChangeResult> {
  return changeUserPlan(userId, ADMIN_ACTOR_ID, input);
}

// Who a "Send a message" link is for. A deactivated account cannot read it.
export async function getMessageReceiver(userId: string): Promise<{ id: string; name: string; email: string } | null> {
  const user = await findUser(userId);
  return user && !user.inactive ? { id: user.id, name: user.name, email: user.email } : null;
}
