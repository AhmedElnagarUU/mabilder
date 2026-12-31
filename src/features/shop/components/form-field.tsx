import type { ReactNode } from "react";

// A `group` holds several controls (chips, photos), so it must not be a <label>.
export function FormField({
  label,
  hint,
  error,
  group = false,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  group?: boolean;
  children: ReactNode;
}) {
  const content = (
    <>
      <span className="mb-1.5 block text-[15px] font-medium text-soft">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-[15px] text-muted">{hint}</span> : null}
      {error ? (
        <span role="alert" className="mt-1.5 block text-[15px] text-danger">
          {error}
        </span>
      ) : null}
    </>
  );

  return group ? (
    <div role="group" aria-label={label} className="min-w-0">
      {content}
    </div>
  ) : (
    <label className="block min-w-0">{content}</label>
  );
}
