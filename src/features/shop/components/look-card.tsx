import type { StoreCategory, StoreStyle } from "@/features/stores/types";
import { StylePreview } from "./style-preview";

export function LookCard({
  style, category, name, reason, selected, onPick,
}: {
  style: StoreStyle;
  category: StoreCategory;
  name: string;
  reason?: string;
  selected: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      className={`flex min-w-0 flex-col items-stretch rounded-2xl border-2 p-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
        selected ? "border-accent" : "border-transparent"
      }`}
    >
      <StylePreview style={style} category={category} />
      <span className={`mt-1.5 mb-0.5 block text-[15px] ${selected ? "text-accent" : "text-soft"}`}>{name}</span>
      {reason ? <span className="block px-1 pb-1 text-[13px] leading-snug text-muted">{reason}</span> : null}
    </button>
  );
}
