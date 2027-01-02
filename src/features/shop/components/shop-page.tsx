import type { ReactNode } from "react";

// What changes inside the frame: the title, its button, and the page itself.
export function ShopPage({
  title,
  subtitle,
  action,
  children,
}: {
  title: ReactNode;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className="flex items-end justify-between gap-4 pt-6 pb-5">
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(26px,2.4vw,29px)] leading-[1.1] font-light tracking-[-0.045em] text-[#f1f1ee]">
            {title}
          </h1>
          {subtitle ? <p className="mt-2 text-[14px] text-muted">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </>
  );
}
