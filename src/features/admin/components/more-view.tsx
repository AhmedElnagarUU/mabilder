import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Icon } from "@/shared/ui/icon";
import { moreItems, type AdminNavId } from "./nav-items";
import { AdminSignOutButton } from "./sign-out-button";

const notes: Partial<Record<AdminNavId, string>> = {
  messages: "Read, reply and write to sellers",
  settings: "Wallets, InstaPay and instructions",
};

export function MoreView({ newMessages }: { newMessages: number }) {
  return (
    <div className="max-w-xl space-y-3">
      {moreItems.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className="flex min-h-[4.5rem] items-center gap-3 rounded-card border border-line bg-white/[0.02] p-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/[0.05] text-soft">
            <Icon name={item.icon} className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-medium text-ink">{item.label}</span>
            <span className="block text-sm text-muted">{notes[item.id]}</span>
          </span>
          {item.id === "messages" && newMessages > 0 ? <Badge tone="warn">{newMessages} new</Badge> : null}
          <Icon name="chevron" className="h-4 w-4 shrink-0 -rotate-90 text-muted rtl:rotate-90" />
        </Link>
      ))}
      <AdminSignOutButton />
    </div>
  );
}
