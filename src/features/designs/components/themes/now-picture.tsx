"use client";

import { useRef, useState } from "react";
import { useBox } from "../customize/use-box";
import { nowPicturePath } from "../../theme-choice";

export const PHONE_PICTURE = { width: 390, height: 640 };
export const COMPUTER_PICTURE = { width: 1280, height: 800 };

// The seller's own store as customers see it now, drawn small.
export function NowPicture({ size }: { size: typeof PHONE_PICTURE }) {
  const area = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const { width } = useBox(area);

  return (
    <div
      ref={area}
      aria-hidden
      className={`relative w-full overflow-hidden rounded-2xl bg-white/[0.06] ${loaded ? "" : "animate-pulse"}`}
      style={{ aspectRatio: `${size.width} / ${size.height}` }}
    >
      {/* Only once the page runs: a frame that loaded before that would never be shown. */}
      {width > 0 ? (
        // Without allow-scripts the store's scripts do not run: a picture needs none, and it loads much faster.
        <iframe
          src={nowPicturePath}
          title=""
          inert
          tabIndex={-1}
          sandbox="allow-same-origin"
          scrolling="no"
          onLoad={() => setLoaded(true)}
          className={`pointer-events-none absolute start-0 top-0 origin-top-left border-0 rtl:origin-top-right ${loaded ? "" : "invisible"}`}
          style={{ ...size, transform: `scale(${width / size.width})` }}
        />
      ) : null}
    </div>
  );
}
