// The root layout of a landing page: there is no shared layout above it.
import type { ReactNode } from "react";
import { loadOffer } from "@/features/landing-pages/public/load";
import { OfferFrame } from "@/features/landing-pages/public/offer-frame";
import "../offer.css";

// Price, stock and orders are live, so a landing page is never kept in a cache.
export const dynamic = "force-dynamic";

export default async function OfferLayout({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  return <OfferFrame page={await loadOffer((await params).slug)}>{children}</OfferFrame>;
}
