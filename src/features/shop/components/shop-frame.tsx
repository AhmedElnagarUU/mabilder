import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { hasConnection } from "@/features/agents/connections";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { loadPlanAccess, PlanBadge } from "@/features/billing/components/plan-badge";
import { SendFeedbackButton } from "@/features/feedback/components/send-feedback-button";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { countNewOrders } from "@/features/orders/service";
import { LocaleSwitcher } from "@/shared/i18n/locale-switcher";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Logo } from "@/shared/ui/logo";
import { BottomNav } from "./bottom-nav";
import { NewOrdersProvider } from "./new-orders";
import { PageCrumb } from "./page-crumb";
import { ShopSidebar, type ShopUser } from "./shop-sidebar";
import { StoreBackLink } from "./store-back-link";

// The badge is a hint: a page must still open when the count cannot be read.
async function loadNewOrders(ownerId: string): Promise<number> {
  try {
    return await countNewOrders(ownerId);
  } catch (error) {
    console.error(error);
    return 0;
  }
}

async function ShopHeader({ userId }: { userId: string }) {
  const common = await getTranslations("common");

  return (
    <header className="flex h-16 items-center justify-between gap-3 border-b border-line-soft md:h-14">
      <span className="md:hidden">
        <Logo href="/shop" />
      </span>
      <p className="hidden items-center gap-2 text-[13px] text-faint md:flex">
        <b className="font-medium text-soft">{common("appName")}</b>
        <Icon name="chevron" className="h-2.5 w-2.5 -rotate-90 rtl:rotate-90" />
        <PageCrumb />
      </p>
      <div className="flex items-center gap-2 max-md:[&>div>button]:h-11 max-md:[&>div>button]:w-11">
        <span className="hidden items-center gap-2 md:flex">
          <PlanBadge userId={userId} />
          <SendFeedbackButton />
        </span>
        <NotificationBell />
        <LocaleSwitcher className={buttonClass("secondary", "sm", "px-3.5 max-md:h-11")} />
        <span className="hidden md:inline-flex">
          <SignOutButton className={buttonClass("secondary", "sm", "px-3.5")} />
        </span>
      </div>
    </header>
  );
}

// The dashboard frame: the side menu on wide screens, the bottom menu on phones.
export async function ShopFrame({ user, children }: { user: ShopUser; children: ReactNode }) {
  // Kept for the header, so that it does not wait for the two reads below.
  void loadPlanAccess(user.id);
  const [newOrders, agentConnected] = await Promise.all([loadNewOrders(user.id), hasConnection(user.id)]);

  return (
    <NewOrdersProvider initial={newOrders}>
      <div className="relative min-h-dvh">
        <div aria-hidden className="studio-grid pointer-events-none fixed inset-0 z-0" />
        <div className="relative z-10 flex min-h-dvh">
          <ShopSidebar user={user} agentConnected={agentConnected} />
          <div className="min-w-0 flex-1 px-4 sm:px-6 lg:px-8">
            <ShopHeader userId={user.id} />
            <main className="max-w-5xl pb-[calc(7rem+env(safe-area-inset-bottom))] text-base md:pb-12">
              <StoreBackLink />
              {children}
            </main>
          </div>
        </div>
        <BottomNav />
      </div>
    </NewOrdersProvider>
  );
}
