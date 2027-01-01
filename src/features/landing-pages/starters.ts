// What a new page starts with. Only words that are true for every seller: no facts, reviews or numbers.
// A part whose own words are still empty is not shown to customers.
import type { StoreLocale } from "../stores/types";
import type { PageSection, PageSectionType, PageTemplate, PageTheme } from "./types";

export const templateOrder: Record<PageTemplate, readonly PageSectionType[]> = {
  "quick-offer": ["hero", "order", "benefits", "steps", "reviews", "faq"],
  beauty: ["hero", "benefits", "gallery", "story", "reviews", "steps", "order", "faq"],
  gadget: ["hero", "specs", "benefits", "gallery", "steps", "reviews", "order", "faq"],
  fashion: ["hero", "gallery", "specs", "benefits", "reviews", "steps", "order", "faq"],
  "home-kitchen": ["hero", "story", "benefits", "gallery", "specs", "steps", "reviews", "order", "faq"],
  story: ["hero", "story", "gallery", "benefits", "reviews", "steps", "order", "faq"],
};

const themeByTemplate: Record<PageTemplate, PageTheme> = {
  "quick-offer": "sunset",
  beauty: "rose",
  gadget: "ink",
  fashion: "sand",
  "home-kitchen": "forest",
  story: "sky",
};

const starterWords = {
  en: {
    badge: "Cash on delivery",
    benefits: "Why choose it",
    gallery: "See it up close",
    specs: "Details",
    steps: "How to order",
    stepItems: [
      { title: "Fill in the form", text: "Write your name, phone number and address." },
      { title: "Send your order", text: "We receive it right away." },
      { title: "Pay on delivery", text: "You pay in cash when your order arrives." },
    ],
    story: "The story",
    reviews: "What our customers say",
    faq: "Common questions",
    faqItems: [
      { question: "How do I order?", answer: "Fill in the form on this page with your name, phone number and address." },
      { question: "How do I pay?", answer: "In cash, when your order arrives." },
    ],
    order: "Order now",
    orderNote: "You pay in cash when your order arrives.",
  },
  ar: {
    badge: "الدفع عند الاستلام",
    benefits: "لماذا تختاره",
    gallery: "شاهده عن قرب",
    specs: "التفاصيل",
    steps: "كيف تطلب",
    stepItems: [
      { title: "املأ النموذج", text: "اكتب اسمك ورقم هاتفك وعنوانك." },
      { title: "أرسل طلبك", text: "يصلنا طلبك فورًا." },
      { title: "ادفع عند الاستلام", text: "تدفع نقدًا عند وصول طلبك." },
    ],
    story: "الحكاية",
    reviews: "ماذا يقول عملاؤنا",
    faq: "أسئلة شائعة",
    faqItems: [
      { question: "كيف أطلب؟", answer: "املأ النموذج في هذه الصفحة باسمك ورقم هاتفك وعنوانك." },
      { question: "كيف أدفع؟", answer: "نقدًا، عند وصول طلبك." },
    ],
    order: "اطلب الآن",
    orderNote: "تدفع نقدًا عند وصول طلبك.",
  },
} as const satisfies Record<StoreLocale, object>;

function starterSection(type: PageSectionType, locale: StoreLocale): PageSection {
  const words = starterWords[locale];

  switch (type) {
    case "hero":
      return { type, headline: "", text: "", badge: words.badge };
    case "benefits":
      return { type, hidden: false, title: words.benefits, items: [] };
    case "gallery":
      return { type, hidden: false, title: words.gallery };
    case "specs":
      return { type, hidden: false, title: words.specs, items: [] };
    case "steps":
      return { type, hidden: false, title: words.steps, items: words.stepItems.map((item) => ({ ...item })) };
    case "story":
      return { type, hidden: false, title: words.story, text: "", photo: null };
    case "reviews":
      return { type, hidden: false, title: words.reviews, items: [] };
    case "faq":
      return { type, hidden: false, title: words.faq, items: words.faqItems.map((item) => ({ ...item })) };
    case "order":
      return { type, title: words.order, note: words.orderNote };
  }
}

export function starterSections(template: PageTemplate, locale: StoreLocale): PageSection[] {
  return templateOrder[template].map((type) => starterSection(type, locale));
}

// The order of the new template with the words the page already has. Parts the template does not use stay at the end.
export function mergeTemplate(sections: PageSection[], template: PageTemplate, locale: StoreLocale): PageSection[] {
  const order = templateOrder[template];
  const saved = new Map(sections.map((section) => [section.type, section]));

  return [
    ...order.map((type) => saved.get(type) ?? starterSection(type, locale)),
    ...sections.filter((section) => !order.includes(section.type)),
  ];
}

export function defaultTheme(template: PageTemplate): PageTheme {
  return themeByTemplate[template];
}
