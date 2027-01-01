import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LandingPageView } from "@/features/landing-pages/public/landing-page-view";
import { loadOfferPreview } from "@/features/landing-pages/public/load";

type Props = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await loadOfferPreview((await params).key);
  return { title: page?.name };
}

export default async function OfferPreviewPage({ params }: Props) {
  const page = await loadOfferPreview((await params).key);

  if (!page) {
    notFound();
  }

  setRequestLocale(page.locale);
  const t = await getTranslations({ locale: page.locale, namespace: "offer.preview" });

  return (
    <>
      <p className="offer-preview">{t("strip")}</p>
      <LandingPageView page={page} mode="preview" />
    </>
  );
}
