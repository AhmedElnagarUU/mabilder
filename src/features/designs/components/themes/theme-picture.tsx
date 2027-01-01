"use client";

import { useEffect, useRef, useState } from "react";
import { useBox } from "../customize/use-box";
import { themePicturePath, type ThemeChoice } from "../../theme-choice";
import { takeTurn } from "./loading-turns";

export const PHONE_PICTURE = { width: 390, height: 640 };
export const COMPUTER_PICTURE = { width: 1280, height: 800 };
const NEAR = "400px";

// The seller's own store in a theme, drawn small. It loads only once it is near the screen, and then stays.
export function ThemePicture({ choice, size, background }: { choice: ThemeChoice; size: typeof PHONE_PICTURE; background?: string }) {
  const area = useRef<HTMLDivElement>(null);
  const endTurn = useRef<() => void>(undefined);
  const [started, setStarted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { width } = useBox(area);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          endTurn.current = takeTurn(() => setStarted(true));
        }
      },
      { rootMargin: NEAR },
    );

    if (area.current) {
      observer.observe(area.current);
    }

    return () => {
      observer.disconnect();
      endTurn.current?.();
    };
  }, []);

  function finish(): void {
    setLoaded(true);
    endTurn.current?.();
  }

  return (
    <div
      ref={area}
      aria-hidden
      className={`relative w-full overflow-hidden rounded-2xl bg-white/[0.06] ${loaded ? "" : "animate-pulse"}`}
      style={{ aspectRatio: `${size.width} / ${size.height}`, backgroundColor: background }}
    >
      {started ? (
        // Without allow-scripts the store's scripts do not run: a picture needs none, and it loads much faster.
        <iframe
          src={themePicturePath(choice)}
          title=""
          inert
          tabIndex={-1}
          sandbox="allow-same-origin"
          scrolling="no"
          onLoad={finish}
          className={`pointer-events-none absolute start-0 top-0 origin-top-left border-0 transition-opacity rtl:origin-top-right ${loaded ? "" : "opacity-0"}`}
          style={{ ...size, transform: `scale(${width / size.width})` }}
        />
      ) : null}
    </div>
  );
}
