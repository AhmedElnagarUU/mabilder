import { z } from "zod";
import type { ActivityItem } from "../activity/types";
import type { AgentAction } from "../agents/actions/types";
import type { FeedbackEntry } from "../feedback/types";
import type { PaymentItem } from "../billing/payments/types";
import type { AccessState } from "../billing/types";
import { storeStates, type StoreState } from "../stores/state";

export const USERS_PAGE_SIZE = 25;
export const STORES_PAGE_SIZE = 25;

export const planFilters = ["trial", "trial_ending", "active", "expired"] as const;

export type PlanFilter = (typeof planFilters)[number];

// Lenient on purpose: a bad filter in the URL falls back to the default instead of failing the page.
export const userListQuerySchema = z.object({
  search: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(["active", "inactive"]).optional().catch(undefined),
  plan: z.enum(planFilters).optional().catch(undefined),
  sort: z.enum(["lastActive", "joined"]).catch("lastActive"),
  page: z.coerce.number().int().min(1).catch(1),
});

export type UserListQuery = z.output<typeof userListQuerySchema>;

export const storeListQuerySchema = z.object({
  search: z.string().trim().max(100).optional().catch(undefined),
  state: z.enum(storeStates).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
});

export type StoreListQuery = z.output<typeof storeListQuerySchema>;

export const closeStoreSchema = z.object({ reason: z.string().trim().min(3).max(500) });

export const ADMIN_ACTOR_ID = "admin";

export type OverviewStats = {
  totalUsers: number;
  activeToday: number;
  active7Days: number;
  active30Days: number;
  newSignUps7Days: number;
  inactiveUsers: number;
  trialUsers: number;
  proUsers: number;
  expiredUsers: number;
  stores: number;
  newStores7Days: number;
  openStores: number;
  notOpenStores: number;
  closedStores: number;
  products: number;
  orders7Days: number;
};

// What waits for the admin now. A null text means nothing waits.
export type AdminTasks = {
  payments: { count: number; oldestAt: string | null };
  messages: { count: number; latestFrom: string | null };
  trialsEnding: { count: number; firstEndsAt: string | null };
};

export type NavCounts = { payments: number; messages: number };

// Counts only: the admin never sees who ordered from a store.
export type StoreListItem = {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  slug: string;
  category: string;
  imageUrl: string;
  state: StoreState;
  products: number;
  orders: number;
  createdAt: string;
};

export type StoreListPage = {
  items: StoreListItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

export type AdminStoreDetail = StoreListItem & {
  ownerEmail: string;
  ownerInactive: boolean;
  plan: UserPlan;
  locale: string;
  look: string;
  pixels: string[];
  soldOut: number;
  orders7Days: number;
  closedReason: string | null;
};

export type UserListItem = {
  id: string;
  name: string;
  email: string;
  inactive: boolean;
  plan: UserPlan;
  store: { id: string; name: string } | null;
  lastActiveAt: string | null;
  createdAt: string | null;
};

export type UserListPage = {
  items: UserListItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  inactive: boolean;
  locale: string | null;
  lastActiveAt: string | null;
  createdAt: string | null;
};

export type UserPlan = {
  state: AccessState;
  until: string | null;
};

export type UserDetail = {
  user: UserProfile;
  plan: UserPlan;
  store: { id: string; name: string } | null;
  activity: ActivityItem[];
  agentActions: AgentAction[];
  feedback: FeedbackEntry[];
};

export type AdminPaymentRow = PaymentItem & {
  userName: string;
  userEmail: string;
};

export type AdminPaymentList = {
  items: AdminPaymentRow[];
  expectedPriceEgp: number | null;
};

export type AccountChangeResult = "ok" | "not_found";
