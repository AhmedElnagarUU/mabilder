"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { isPreviewUpdate } from "../preview-message";

// Redraws the preview in place when the Customize page around it saved a change, then shows the changed part.
export function PreviewSync() {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const part = useRef<number | null>(null);

  useEffect(() => {
    function onMessage(event: MessageEvent): void {
      if (event.origin !== window.location.origin || !isPreviewUpdate(event.data)) {
        return;
      }

      part.current = event.data.part;
      startRefresh(() => router.refresh());
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [router]);

  useEffect(() => {
    if (refreshing || part.current === null) {
      return;
    }

    document.querySelector("main")?.children[part.current]?.scrollIntoView({ block: "center" });
    part.current = null;
  }, [refreshing]);

  return null;
}
