import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { Icon } from "@/shared/ui/icon";

function ConnectedMark({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap text-ok">
      <span aria-hidden className="h-[7px] w-[7px] rounded-full bg-ok" />
      {label}
    </span>
  );
}

// In the side menu. The narrow menu shows only the icon, with a dot when an agent is connected.
export function AgentMenuLink({ connected, active }: { connected: boolean; active: boolean }) {
  const t = useTranslations("agents.links");

  return (
    <Link
      href="/shop/agents"
      aria-current={active ? "page" : undefined}
      className="gold-edge relative my-2 flex h-10 w-[42px] items-center justify-center rounded-[11px] text-ink outline-none transition hover:brightness-125 focus-visible:ring-2 focus-visible:ring-accent/40 min-[980px]:w-full min-[980px]:justify-start min-[980px]:gap-2.5 min-[980px]:px-3"
    >
      <Icon name="spark" className="h-[17px] w-[17px] shrink-0 text-accent-bright" />
      <span className="truncate text-sm max-[979px]:sr-only">{t("menu")}</span>
      <span className="ms-auto text-[11px] max-[979px]:sr-only">
        {connected ? (
          <ConnectedMark label={t("connected")} />
        ) : (
          <span className="rounded-full bg-accent/15 px-2 py-1 whitespace-nowrap text-accent-bright">{t("connect")}</span>
        )}
      </span>
      {connected ? (
        <span aria-hidden className="absolute -end-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-canvas bg-ok min-[980px]:hidden" />
      ) : null}
    </Link>
  );
}

// On the home page of phones, whose bottom menu is full.
export function AgentCard({ connected }: { connected: boolean }) {
  const t = useTranslations("agents.links");

  return (
    <Link
      href="/shop/agents"
      className="gold-edge flex items-center gap-3.5 rounded-panel px-4 py-3.5 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 md:hidden"
    >
      <Icon name="spark" className="h-6 w-6 shrink-0 text-accent-bright" />
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] text-ink">{t("menu")}</span>
        <span className="mt-0.5 block text-[14px] leading-snug text-muted">{t("about")}</span>
      </span>
      <span className="text-[14px]">
        {connected ? (
          <ConnectedMark label={t("connected")} />
        ) : (
          <span className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-[15px] font-medium text-on-accent">
            {t("connect")}
          </span>
        )}
      </span>
    </Link>
  );
}
