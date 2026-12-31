// The sections made of the seller's own words and photos.
import { getTranslations } from "next-intl/server";
import type { DesignSection } from "../../../stores/design";
import type { PublicStore } from "../../../stores/types";
import { fitText } from "../../fit";
import { Photo } from "../photo";

type Section<Type extends DesignSection["type"]> = Extract<DesignSection, { type: Type }>;

export function StorySection({ section }: { section: Section<"story"> }) {
  return (
    <section className={`x-story s-textured ${section.photoUrl ? "" : "x-story-words"}`}>
      <div className="s-wrap x-story-inner">
        <h2 className="x-story-title">{section.title}</h2>
        {section.photoUrl ? <Photo src={section.photoUrl} alt="" className="x-story-photo" /> : null}
        <p className="x-story-text">{section.text}</p>
      </div>
    </section>
  );
}

export async function GallerySection({ store, section }: { store: PublicStore; section: Section<"gallery"> }) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.sections" });

  return (
    <section className="s-wrap s-section">
      <h2 className="s-section-title">{section.title ?? t("gallery")}</h2>
      <ul className="x-gallery">
        {section.photoUrls.map((url, index) => (
          <li key={`${index}-${url}`}>
            <Photo src={url} alt="" className="x-gallery-photo" />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StatementSection({ section }: { section: Section<"statement"> }) {
  return (
    <section className="x-statement s-textured">
      <div className="s-wrap">
        <p className="s-fit" style={fitText(section.text)}>
          {section.text}
        </p>
      </div>
    </section>
  );
}

// The second copy only fills the moving line and is hidden from screen readers.
export function TickerSection({ section }: { section: Section<"ticker"> }) {
  return (
    <section className="x-ticker">
      <div className="x-ticker-track">
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy || undefined}>
            {section.items.map((item, index) => (
              <li key={`${index}-${item}`}>{item}</li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

export function QuestionsSection({ section }: { section: Section<"questions"> }) {
  return (
    <section className="s-wrap s-section x-questions">
      <h2 className="s-section-title">{section.title}</h2>
      <div>
        {section.items.map((item, index) => (
          <details key={`${index}-${item.question}`}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
