"use client";

import { useEffect, useRef, useState } from "react";

function leavesPage(event: MouseEvent, link: HTMLElement): boolean {
  if (!(link instanceof HTMLAnchorElement)) {
    return true;
  }

  const opensHere = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && link.target !== "_blank";
  return opensHere && link.origin === window.location.origin && link.pathname !== window.location.pathname;
}

// Asks before unsaved words are lost: the browser asks when the tab closes, and the page asks for links inside the dashboard
// and for the language button (data-leaves-page).
export function useLeaveGuard(dirty: boolean) {
  const [link, setLink] = useState<HTMLElement | null>(null);
  const allowed = useRef(false);

  useEffect(() => {
    if (!dirty) {
      return;
    }

    function askOnClose(event: BeforeUnloadEvent): void {
      if (!allowed.current) {
        event.preventDefault();
      }
    }

    function askOnLink(event: MouseEvent): void {
      const pressed = event.target instanceof Element ? event.target.closest<HTMLElement>("a[href], [data-leaves-page]") : null;

      if (pressed && !event.defaultPrevented && !allowed.current && leavesPage(event, pressed)) {
        event.preventDefault();
        event.stopPropagation();
        setLink(pressed);
      }
    }

    window.addEventListener("beforeunload", askOnClose);
    document.addEventListener("click", askOnLink, true);

    return () => {
      window.removeEventListener("beforeunload", askOnClose);
      document.removeEventListener("click", askOnLink, true);
    };
  }, [dirty]);

  function leave(): void {
    allowed.current = true;
    link?.click();
  }

  return { asking: link !== null, stay: () => setLink(null), leave };
}
