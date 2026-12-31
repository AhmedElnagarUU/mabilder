export function Toggle({
  label,
  hint,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center justify-between gap-4 rounded-xl text-start outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-50"
    >
      <span className="min-w-0">
        <span className="block text-base font-medium text-ink">{label}</span>
        {hint ? <span className="block text-[15px] text-muted">{hint}</span> : null}
      </span>
      <span aria-hidden className={`flex h-8 w-14 shrink-0 rounded-full p-1 ${checked ? "justify-end bg-accent" : "justify-start bg-white/15"}`}>
        <span className="h-6 w-6 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}
