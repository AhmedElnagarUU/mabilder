import { requirePageUser, type SessionUser } from "@/features/auth/session";
import { loadPlanAccess } from "@/features/billing/components/plan-badge";
import { countNewOrders } from "@/features/orders/service";

// Every dashboard page: the signed-in owner. What the frame around the page shows is read from here on,
// next to the page's own data instead of after it; both reads are kept for the rest of the request.
export async function requireShopUser(locale: string, nextPath: string): Promise<SessionUser> {
  const user = await requirePageUser(locale, nextPath);

  void loadPlanAccess(user.id);
  // The frame handles the failure when it asks again.
  countNewOrders(user.id).catch(() => {});

  return user;
}
