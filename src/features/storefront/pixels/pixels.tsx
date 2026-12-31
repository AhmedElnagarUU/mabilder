"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { StorePixels } from "../../stores/marketing";
import type { StoreCurrency } from "../../stores/types";
import { installPixels, trackPageView } from "./track";

// Mounted once in the store layout, before the page, so that its effects run first.
export function Pixels({ pixels, storeId, currency }: { pixels: StorePixels; storeId: string; currency: StoreCurrency }) {
  const pathname = usePathname();

  useEffect(() => installPixels(pixels, { storeId, currency }), [pixels, storeId, currency]);
  useEffect(() => trackPageView(pathname), [pathname]);

  return null;
}
