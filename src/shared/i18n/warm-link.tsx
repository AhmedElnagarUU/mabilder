"use client";

import type { ComponentProps } from "react";
import { useWarm } from "@/shared/ui/use-warm";
import { Link } from "./navigation";

// Not for a page that must be read from the server on every visit.
export function WarmLink(props: ComponentProps<typeof Link>) {
  return <Link {...props} {...useWarm()} />;
}
