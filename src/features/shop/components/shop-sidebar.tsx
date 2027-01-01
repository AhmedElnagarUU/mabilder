import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { Logo } from "@/shared/ui/logo";
import { SidebarNav } from "./sidebar-nav";

export type ShopUser = { id: string; name: string; email: string };

function initialOf(name: string): string {
  return (name.trim()[0] ?? "B").toUpperCase();
}

export function ShopSidebar({ user, newOrders, agentConnected }: { user: ShopUser; newOrders: number; agentConnected: boolean }) {
  const t = useTranslations("shop");
  const common = useTranslations("common");

  return (
    <aside className="sticky top-0 hidden h-screen w-[68px] shrink-0 flex-col border-e border-line-soft bg-[linear-gradient(180deg,rgba(11,11,13,0.85),rgba(6,6,7,0.92))] px-2.5 py-5 backdrop-blur-2xl md:flex min-[980px]:w-[224px] min-[980px]:px-[17px]">
      <Link
        href="/shop"
        className="grid place-items-center rounded-lg px-1 min-[980px]:flex min-[980px]:items-center min-[980px]:justify-start min-[980px]:gap-2.5 min-[980px]:px-2"
      >
        <Logo showName={false} href={null} />
        <span className="hidden font-display text-[17px] font-medium tracking-[-0.03em] text-ink min-[980px]:inline">
          {common("appName")}
        </span>
      </Link>

      <div className="mt-6 flex items-center justify-center gap-2.5 rounded-[11px] border border-line-soft bg-white/[0.022] p-2 min-[980px]:justify-start min-[980px]:p-2.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] border border-white/10 bg-[linear-gradient(145deg,#28312f,#121817)] font-mono text-[13px] text-[#c8ded8]">
          {initialOf(user.name)}
        </span>
        <span className="hidden min-w-0 min-[980px]:block">
          <small className="mono-label block text-[11px] tracking-[0.13em] text-dim">{t("settings.account")}</small>
          <b className="mt-0.5 block truncate text-[13px] font-medium text-[#d6d6d4]">{user.name}</b>
          <small className="block truncate text-[11px] text-faint">
            <bdi dir="ltr">{user.email}</bdi>
          </small>
        </span>
      </div>

      <p className="mono-label mt-6 hidden px-2 text-[11px] tracking-[0.14em] text-faint min-[980px]:block">
        {t("nav.navigation")}
      </p>
      <SidebarNav newOrders={newOrders} agentConnected={agentConnected} />
    </aside>
  );
}
