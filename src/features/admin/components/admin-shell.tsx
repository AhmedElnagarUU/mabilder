import type { ReactNode } from "react";
import { Link } from "@/shared/i18n/navigation";
import { Icon } from "@/shared/ui/icon";
import { Logo } from "@/shared/ui/logo";
import { getNavCounts } from "../service";
import type { NavCounts } from "../types";
import { AdminBottomNav } from "./bottom-nav";
import { mainItems, moreItems, type AdminNavId } from "./nav-items";
import { AdminSignOutButton } from "./sign-out-button";

function SideNav({ active, counts }: { active: AdminNavId; counts: NavCounts }) {
  return (
    <nav aria-label="Admin" className="mt-6">
      <ul className="flex flex-col gap-0.5">
        {[...mainItems, ...moreItems].map((item) => {
          const count = item.count ? counts[item.count] : 0;

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={active === item.id ? "page" : undefined}
                className={`flex h-[42px] items-center gap-2.5 rounded-[9px] border px-3 text-sm transition-colors ${
                  active === item.id
                    ? "border-white/[0.07] bg-white/[0.065] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                    : "border-transparent text-soft hover:bg-white/[0.033] hover:text-ink"
                }`}
              >
                <Icon name={item.icon} className="h-[17px] w-[17px] shrink-0 opacity-70" />
                <span className="truncate">{item.label}</span>
                {count > 0 ? (
                  <span className="ms-auto grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-canvas">
                    {count > 99 ? "99+" : count}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// The admin frame: the side menu on wide screens, the bottom menu on phones.
export async function AdminShell({
  title,
  active,
  back,
  action,
  children,
}: {
  title: string;
  active: AdminNavId;
  // The page to go back to, for a page inside another one.
  back?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const counts = await getNavCounts();

  return (
    <div className="relative min-h-dvh">
      <div aria-hidden className="studio-grid pointer-events-none fixed inset-0 z-0" />

      <div className="relative z-10 mx-auto flex min-h-dvh">
        <aside className="sticky top-0 hidden h-dvh w-[224px] shrink-0 flex-col border-e border-line-soft bg-[linear-gradient(180deg,rgba(11,11,13,0.85),rgba(6,6,7,0.92))] px-[17px] py-5 backdrop-blur-2xl md:flex">
          <Link href="/admin" className="flex items-center gap-2.5 rounded-lg px-2">
            <Logo showName={false} href={null} />
            <span className="font-display text-[17px] font-medium tracking-[-0.03em] text-ink">Admin</span>
          </Link>
          <SideNav active={active} counts={counts} />
          <div className="mt-auto border-t border-line-soft pt-3">
            <AdminSignOutButton />
          </div>
        </aside>

        <div className="min-w-0 flex-1 px-4 sm:px-6 lg:px-8">
          <main className="max-w-6xl pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
            <div className="flex min-h-11 items-center gap-3 pt-5 pb-5 md:pt-8 md:pb-6">
              {back ? (
                <Link
                  href={back}
                  aria-label="Back"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/40"
                >
                  <Icon name="chevron" className="h-5 w-5 rotate-90 rtl:-rotate-90" />
                </Link>
              ) : null}
              <h1 className="min-w-0 flex-1 truncate font-display text-[28px] leading-tight font-normal tracking-[-0.04em]">
                {title}
              </h1>
              {action}
            </div>
            {children}
          </main>
        </div>
      </div>
      <AdminBottomNav active={active} counts={counts} />
    </div>
  );
}
