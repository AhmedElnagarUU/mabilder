"use client";

import { useState } from "react";

// For a link: loads the whole page as soon as the visitor points at the link, touches it or reaches it with the keyboard.
// Until then Next.js loads only what it loads for every link.
export function useWarm() {
  const [wanted, setWanted] = useState(false);
  const want = () => setWanted(true);

  return { prefetch: wanted ? true : null, onPointerEnter: want, onFocus: want };
}
