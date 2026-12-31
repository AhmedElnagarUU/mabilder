import { buttonClass } from "../../../shared/ui/button";
import { inputClass } from "../../../shared/ui/field";

// The shared controls, made bigger for thumbs: 16px text also stops iOS from zooming.
export const shopInput = `${inputClass} min-h-12 text-base!`;

export const primaryButton = buttonClass("accent", "lg", "text-base!");
export const secondaryButton = buttonClass("secondary", "lg", "text-base!");
export const quietButton = buttonClass("ghost", "md", "min-h-11 text-[15px]!");

export const panel = 
  "rounded-panel border border-line-soft bg-[linear-gradient(160deg,rgba(255,255,255,0.04),rgba(255,255,255,0.012))] p-4";

export function chipClass(selected: boolean): string {
  return `inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border px-4 text-[15px] whitespace-nowrap outline-none transition focus-visible:ring-2 focus-visible:ring-accent/40 ${
    selected ? "border-accent bg-accent/15 text-accent" : "border-line bg-white/[0.03] text-soft"
  }`;
}
