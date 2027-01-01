"use client";

import { useRef, type MouseEvent } from "react";
import { NextIntlClientProvider } from "next-intl";
import { useBox } from "@/features/designs/components/customize/use-box";
import { LandingPageView, type PageMode } from "../public/landing-page-view";
import type { PageMessages } from "../public/page-messages";
import type { PublicPage } from "../types";

// The dashboard can be in one language and the page in the other.
export type MessagesByLocale = Record<PublicPage["locale"], PageMessages>;
type CanvasProps = { page: PublicPage; messages: MessagesByLocale; mode: PageMode };

const PHONE_WIDTH = 390;

// Links do not leave the dashboard. Links to a part of the page go there inside this canvas: other small pages on the
// screen have parts with the same names.
function stayHere(event: MouseEvent<HTMLDivElement>): void {
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  const target = link?.getAttribute("href") ?? "";

  if (link) {
    event.preventDefault();
  }

  if (target.startsWith("#")) {
    event.currentTarget.querySelector(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// A page in its own language. It fits the width of the box around it.
export function PageCanvas({ page, messages, mode }: CanvasProps) {
  return (
    <NextIntlClientProvider locale={page.locale} messages={messages[page.locale]}>
      <div onClickCapture={stayHere}>
        <LandingPageView page={page} mode={mode} />
      </div>
    </NextIntlClientProvider>
  );
}

// The top of a page as on a phone, made small. Only to look at: nothing inside can be pressed or reached with the keyboard.
export function PageThumbnail({ page, messages }: Omit<CanvasProps, "mode">) {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useBox(ref);

  return (
    <div ref={ref} inert aria-hidden dir="ltr" className="aspect-[9/16] w-full overflow-hidden rounded-2xl bg-white/[0.04]">
      {width > 0 ? (
        <div className="text-start" style={{ width: PHONE_WIDTH, transform: `scale(${width / PHONE_WIDTH})`, transformOrigin: "0 0" }}>
          <PageCanvas page={page} messages={messages} mode="preview" />
        </div>
      ) : null}
    </div>
  );
}
