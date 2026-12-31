import type { ReactNode } from "react";

// Stays reachable above the bottom menu while the owner scrolls a long form.
export function SaveBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 space-y-2 rounded-card bg-canvas/90 p-2 backdrop-blur min-[900px]:bottom-4">
      {children}
    </div>
  );
}
