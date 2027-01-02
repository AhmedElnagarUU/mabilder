import type { ReactNode } from "react";
import { headers } from "next/headers";
import { setRequestLocale } from "next-intl/server";
import { requireSession } from "@/features/auth/session";
import { ShopFrame } from "@/features/shop/components/shop-frame";

// Stays in place while the seller goes from page to page. Each page still checks the session itself,
// and sends a visitor who is not signed in to the sign-in page.
export default async function DashboardLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);

  const user = await requireSession(await headers());
  return user ? <ShopFrame user={user}>{children}</ShopFrame> : children;
}
