import { Link } from "@/shared/i18n/navigation";
import { Icon, type IconName } from "@/shared/ui/icon";

export function SidebarLink({
  href,
  label,
  icon,
  active = false,
  external = false,
  gold = false,
  badge = 0,
}: {
  href: string;
  label: string;
  icon: IconName;
  active?: boolean;
  external?: boolean;
  gold?: boolean;
  badge?: number;
}) {
  const baseText = gold ? "text-gold" : "text-soft";
  const hoverText = gold ? "hover:text-gold" : "hover:text-ink";
  const activeText = gold ? "text-gold" : "text-ink";
  const iconOpacity = gold ? "opacity-90" : "opacity-70";
  const className = `flex h-[38px] w-[42px] items-center justify-center rounded-[9px] border transition-colors ${baseText} min-[980px]:w-full min-[980px]:justify-start min-[980px]:gap-2.5 min-[980px]:px-3 ${
    active
      ? "border-white/[0.07] bg-white/[0.065] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
      : "border-transparent hover:bg-white/[0.033]"
  } ${
    active ? activeText : hoverText
  }`;

  const iconElement = (
    <Icon name={icon} className={`h-[15px] w-[15px] shrink-0 ${iconOpacity}`} />
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {iconElement}
        <span className="hidden truncate text-sm min-[980px]:inline">
          {label}
        </span>
      </a>
    );
  }

  return (
    <Link href={href} className={`${className} relative`} aria-current={active ? "page" : undefined}>
      {iconElement}
      <span className="hidden truncate text-sm min-[980px]:inline">{label}</span>
      {badge > 0 ? (
        <span className="absolute -top-1 -end-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-medium leading-none text-canvas min-[980px]:static min-[980px]:ms-auto">
          {badge > 9 ? "9+" : badge}
        </span>
      ) : null}
    </Link>
  );
}
