import { CopyButton } from "./copy-button";

// Commands, settings and addresses are never translated and always read left to right.
export function CodeBlock({ code }: { code: string }) {
  return (
    <div className="min-w-0 space-y-2">
      <pre dir="ltr" className="overflow-x-auto rounded-xl border border-line bg-white/[0.04] px-3.5 py-3 text-start text-[13px] leading-[1.6] text-accent">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} />
    </div>
  );
}
