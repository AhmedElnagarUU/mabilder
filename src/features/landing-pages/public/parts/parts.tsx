// The parts between the first screen and the order form. Their shape comes from the template's style sheet.
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { PageSectionType, PublicPage } from "../../types";
import { galleryPhotos, type SectionOf } from "../sections";
import { PagePhoto } from "./page-photo";

function Part({ type, title, children }: { type: PageSectionType; title: string; children: ReactNode }) {
  const t = useTranslations("offer.parts");

  return (
    <section className={`lp-part lp-${type}`} data-part={type} aria-label={title || t(type)}>
      <div className="lp-in">
        {title ? <h2 className="lp-title">{title}</h2> : null}
        {children}
      </div>
    </section>
  );
}

export function Benefits({ section }: { section: SectionOf<"benefits"> }) {
  return (
    <Part type="benefits" title={section.title}>
      <ul className="lp-items">
        {section.items.map((item, index) => (
          <li key={index}>
            <h3>{item.title}</h3>
            {item.text ? <p>{item.text}</p> : null}
          </li>
        ))}
      </ul>
    </Part>
  );
}

export function Gallery({ section, page }: { section: SectionOf<"gallery">; page: PublicPage }) {
  const t = useTranslations("storefront.product");
  const photos = galleryPhotos(page);
  const total = page.product.photos.length;

  return (
    <Part type="gallery" title={section.title}>
      <ul className="lp-photos" data-count={photos.length} tabIndex={0} aria-label={t("gallery")}>
        {photos.map((photo, index) => (
          <li key={`${index}-${photo}`}>
            <PagePhoto src={photo} alt={t("photo", { name: page.product.name, number: index + 2, total })} sizes="(min-width: 768px) 50vw, 100vw" />
          </li>
        ))}
      </ul>
    </Part>
  );
}

export function Specs({ section }: { section: SectionOf<"specs"> }) {
  return (
    <Part type="specs" title={section.title}>
      <dl className="lp-table">
        {section.items.map((item, index) => (
          <div key={index}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </Part>
  );
}

export function Steps({ section }: { section: SectionOf<"steps"> }) {
  return (
    <Part type="steps" title={section.title}>
      <ol className="lp-items">
        {section.items.map((item, index) => (
          <li key={index}>
            <h3>{item.title}</h3>
            {item.text ? <p>{item.text}</p> : null}
          </li>
        ))}
      </ol>
    </Part>
  );
}

export function Story({ section }: { section: SectionOf<"story"> }) {
  return (
    <Part type="story" title={section.title}>
      <div className="lp-prose">
        {section.text.split(/\n+/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {section.photo ? <PagePhoto src={section.photo} alt="" sizes="(min-width: 768px) 50vw, 100vw" /> : null}
    </Part>
  );
}

const STARS = [1, 2, 3, 4, 5];

function Stars({ rating }: { rating: number }) {
  const t = useTranslations("offer");

  return (
    <p className="lp-stars">
      <span className="lp-sr">{t("rating", { rating })}</span>
      {STARS.map((star) => (
        <svg key={star} viewBox="0 0 20 20" aria-hidden data-on={star <= rating || undefined}>
          <path d="m10 1.8 2.5 5.3 5.8.7-4.3 4 1.1 5.7-5.1-2.8-5.1 2.8L6 11.8l-4.3-4 5.8-.7z" />
        </svg>
      ))}
    </p>
  );
}

export function Reviews({ section }: { section: SectionOf<"reviews"> }) {
  return (
    <Part type="reviews" title={section.title}>
      <ul className="lp-items">
        {section.items.map((item, index) => (
          <li key={index}>
            <figure>
              <Stars rating={item.rating} />
              <blockquote>{item.text}</blockquote>
              <figcaption>{item.name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Part>
  );
}

export function Faq({ section }: { section: SectionOf<"faq"> }) {
  return (
    <Part type="faq" title={section.title}>
      <div className="lp-questions">
        {section.items.map((item, index) => (
          <details key={index}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </Part>
  );
}
