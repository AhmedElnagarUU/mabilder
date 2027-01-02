import type { StoreStyle } from "@/features/stores/types";
import { ExampleLabel, StylePreview } from "./style-preview";

export function LookCard({ style, name, selected, onPick }: { style: StoreStyle; name: string; selected: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      className={`flex min-w-0 flex-col items-stretch rounded-3xl border-2 p-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
        selected ? "border-accent" : "border-transparent"
      }`}
    >
      <StylePreview style={style} />
      <span className={`mt-1.5 block text-[15px] ${selected ? "text-accent" : "text-soft"}`}>{name}</span>
      <ExampleLabel style={style} className="mb-1 text-[13px]" />
    </button>
  );
}
