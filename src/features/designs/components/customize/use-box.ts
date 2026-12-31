import { useEffect, useState, type RefObject } from "react";

export type Box = { width: number; height: number };

// The size of an element, kept up to date. Zero until it is on the page; `present` tells when it comes and goes.
export function useBox(ref: RefObject<HTMLElement | null>, present = true): Box {
  const [box, setBox] = useState<Box>({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(() => setBox({ width: element.offsetWidth, height: element.offsetHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, present]);

  return box;
}
