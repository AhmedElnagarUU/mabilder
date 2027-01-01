// An unknown address has no language, so the message comes in both.
import { getTranslations } from "next-intl/server";

export async function OfferNotFound() {
  const arabic = await getTranslations({ locale: "ar", namespace: "offer.notFound" });
  const english = await getTranslations({ locale: "en", namespace: "offer.notFound" });

  return (
    <main className="offer-missing">
      <section lang="ar" dir="rtl">
        <h1>{arabic("title")}</h1>
        <p>{arabic("text")}</p>
      </section>
      <section lang="en" dir="ltr">
        <h2>{english("title")}</h2>
        <p>{english("text")}</p>
      </section>
    </main>
  );
}
