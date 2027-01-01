// One landing page as customers see it. Works on the server and inside a client component (the editor's live preview).
// It needs the page's words around it, in the page's language: see page-messages.ts.
import { useTranslations } from "next-intl";
import { getDirection } from "../../../shared/i18n/direction";
import type { PageSection, PublicPage } from "../types";
import { Hero } from "./heroes/hero";
import { OrderChoiceProvider } from "./order/order-choice";
import { OrderPart } from "./order/order-part";
import { StickyOrderBar } from "./order/sticky-order-bar";
import { pageStyle } from "./page-style";
import { PageFooter, PageHeader } from "./parts/frame";
import { Benefits, Faq, Gallery, Reviews, Specs, Steps, Story } from "./parts/parts";
import { isSectionEmpty, isSectionHidden } from "./sections";
import "./css/base.css";
import "./css/heroes.css";
import "./css/parts.css";
import "./css/order.css";

// live: customers. preview: the same, without orders. edit: also shows where empty and hidden parts go.
// Pixels are not loaded here: only the public route adds them.
export type PageMode = "live" | "preview" | "edit";

function SectionContent({ section, page, mode }: { section: PageSection; page: PublicPage; mode: PageMode }) {
  switch (section.type) {
    case "hero":
      return <Hero page={page} hero={section} />;
    case "benefits":
      return <Benefits section={section} />;
    case "gallery":
      return <Gallery section={section} page={page} />;
    case "specs":
      return <Specs section={section} />;
    case "steps":
      return <Steps section={section} />;
    case "story":
      return <Story section={section} />;
    case "reviews":
      return <Reviews section={section} />;
    case "faq":
      return <Faq section={section} />;
    case "order":
      return <OrderPart section={section} page={page} live={mode === "live"} />;
  }
}

function MissingPart({ section, hidden }: { section: PageSection; hidden: boolean }) {
  const t = useTranslations("offer");

  return (
    <div className="lp-missing" data-part={section.type}>
      <strong>{t(`parts.${section.type}`)}</strong>
      <span>{t(hidden ? "edit.hidden" : `edit.empty.${section.type === "gallery" ? "photos" : "words"}`)}</span>
    </div>
  );
}

export function LandingPageView({ page, mode }: { page: PublicPage; mode: PageMode }) {
  const { className, style } = pageStyle(page);

  return (
    <div
      className={`lp ${className}`}
      style={style}
      lang={page.locale}
      dir={getDirection(page.locale)}
      data-template={page.template}
      data-mode={mode}
    >
      <OrderChoiceProvider sizes={page.product.sizes}>
        <PageHeader store={page.store} />
        <main>
          {page.sections.map((section) => {
            const hidden = isSectionHidden(section);

            if (hidden || isSectionEmpty(section, page)) {
              return mode === "edit" ? <MissingPart key={section.type} section={section} hidden={hidden} /> : null;
            }

            return <SectionContent key={section.type} section={section} page={page} mode={mode} />;
          })}
        </main>
        <PageFooter store={page.store} />
        {page.product.soldOut ? null : <StickyOrderBar page={page} />}
      </OrderChoiceProvider>
    </div>
  );
}
