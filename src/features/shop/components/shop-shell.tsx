import type { ReactNode } from "react";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { countNewOrders } from "@/features/orders/service";
import { LocaleSwitcher } from "@/shared/i18n/locale-switcher";
import { buttonClass } from "@/shared/ui/button";
import { Logo } from "@/shared/ui/logo";
import { BottomNav } from "./bottom-nav";

// The badge is a hint: a page must still open when the count cannot be read.
async function loadNewOrders(ownerId: string): Promise<number> {
  try {
    return await countNewOrders(ownerId);
  } catch (error) {
    console.error(error);
    return 0;
  }
}

export async function ShopShell({
  ownerId,
  title,
  children,
}: {
  ownerId: string;
  title: string;
  children: ReactNode;
}) {
  const newOrders = await loadNewOrders(ownerId);

  return (
    <div className="min-h-dvh min-[900px]:ps-24">
      <header className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
        <Logo href="/shop" />
        <div className="flex items-center gap-2 [&>div>button]:h-11 [&>div>button]:w-11">
          <NotificationBell />
          <LocaleSwitcher className={buttonClass("secondary", "md", "px-4")} />
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 pt-2 pb-[calc(7rem+env(safe-area-inset-bottom))] text-base min-[900px]:pb-12">
        <h1 className="mb-4 font-display text-2xl font-medium text-ink">{title}</h1>
        {children}
      </main>
      <BottomNav newOrders={newOrders} />
    </div>
  );
}
