"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useWarm } from "../../../shared/ui/use-warm";

// A link to another page of the store.
export function StoreLink(props: ComponentProps<typeof Link>) {
  return <Link {...props} {...useWarm()} />;
}
