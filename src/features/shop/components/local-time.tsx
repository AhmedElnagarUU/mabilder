"use client";

import { useLocale } from "next-intl";
import { useIsClient } from "./use-is-client";

// Rendered in the browser only, so the time is in the owner's time zone.
export function LocalTime({ value }: { value: string }) {
  const locale = useLocale();
  const isClient = useIsClient();
  const format = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return <time dateTime={value}>{isClient ? format.format(new Date(value)) : null}</time>;
}
