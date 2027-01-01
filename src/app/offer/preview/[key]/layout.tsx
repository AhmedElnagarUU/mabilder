// A draft, opened through its secret address: never in search engines, and the address is never passed on.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { loadOfferPreview } from "@/features/landing-pages/public/load";
import { OfferFrame } from "@/features/landing-pages/public/offer-frame";
import "../../offer.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OfferPreviewLayout({ children, params }: { children: ReactNode; params: Promise<{ key: string }> }) {
  return <OfferFrame page={await loadOfferPreview((await params).key)}>{children}</OfferFrame>;
}
