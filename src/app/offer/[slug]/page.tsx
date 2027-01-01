import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { LandingPageView } from "@/features/landing-pages/public/landing-page-view";
import { loadOffer } from "@/features/landing-pages/public/load";
import { offerMetadata } from "@/features/landing-pages/public/offer-metadata";
import { Pixels } from "@/features/storefront/pixels/pixels";
import { ViewProduct } from "@/features/storefront/pixels/view-product";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await loadOffer((await params).slug);
  return page ? offerMetadata(page) : {};
}

export default async function OfferPage({ params }: Props) {
  const page = await loadOffer((await params).slug);

  if (!page) {
    notFound();
  }

  setRequestLocale(page.locale);

  return (
    <>
      {Object.values(page.pixels).some(Boolean) ? (
        <>
          <Pixels pixels={page.pixels} storeId={page.id} currency={page.currency} />
          <ViewProduct productId={page.id} price={page.product.price} />
        </>
      ) : null}
      <LandingPageView page={page} mode="live" />
    </>
  );
}
