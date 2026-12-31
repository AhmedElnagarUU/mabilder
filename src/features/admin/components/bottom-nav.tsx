import { Link } from "@/shared/i18n/navigation";
import { Icon } from "@/shared/ui/icon";
import type { NavCounts } from "../types";
import { mainItems, moreItems, type AdminNavId, type AdminNavItem } from "./nav-items";

const more: AdminNavItem = { id: "more", href: "/admin/more", label: "More", icon: "more", count: "messages" };

export function AdminBottomNav({ active, counts }: { active: AdminNavId; counts: NavCounts }) {
  const current = moreItems.some((item) => item.id === active) ? "more" : active;

  return (
    <nav
      aria-label="Admin menu"
      className="glass-strong fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid h-[4.5rem] max-w-lg grid-cols-5">
        {[...mainItems, more].map((item) => {
          const count = item.count ? counts[item.count] : 0;

          return (
            <li key={item.id} className="min-w-0">
              <Link
                href={item.href}
                aria-current={item.id === current ? "page" : undefined}
                className={`flex h-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                  item.id === current ? "text-accent" : "text-muted"
                }`}
              >
                <span className="relative">
                  <Icon name={item.icon} className="h-6 w-6" />
                  {count > 0 ? (
                    <span className="absolute -end-2.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-canvas">
                      <span aria-hidden>{count > 99 ? "99+" : count}</span>
                      <span className="sr-only">{count} waiting</span>
                    </span>
                  ) : null}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
