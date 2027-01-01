// Example pages for the template gallery and its pictures. Example words only: no customer ever sees these, and there
// are no reviews in them, because reviews are never invented.
import { noPixels } from "../../stores/pixels";
import { readyShipping } from "../../stores/shipping";
import type { StoreLocale } from "../../stores/types";
import type { PageSection, PageTemplate, PageTheme, PublicPage } from "../types";

type Pair = [en: string, ar: string];
type Sample = {
  name: Pair;
  description: Pair;
  price: number;
  oldPrice: number | null;
  sizes?: string[];
  photos: string[];
  sections: (text: (pair: Pair) => string) => PageSection[];
};

const orderQuestion: [Pair, Pair] = [
  ["How do I pay?", "كيف أدفع؟"],
  ["In cash, when the order reaches your door.", "نقدًا عندما يصل الطلب إلى باب بيتك."],
];
const phoneQuestion: [Pair, Pair] = [
  ["Will you call me first?", "هل تتصلون بي أولًا؟"],
  ["Yes. We call the number you write in the form to confirm the address.", "نعم، نتصل بالرقم الذي تكتبه في النموذج لتأكيد العنوان."],
];

const samples: Record<PageTemplate, Sample> = {
  "quick-offer": {
    name: ["Slim watch, leather strap", "ساعة رفيعة بسوار جلد"],
    description: ["A slim round watch with a plain white dial and a brown leather strap.", "ساعة مستديرة رفيعة بمينا أبيض بسيط وسوار جلد بني."],
    price: 84000,
    oldPrice: 120000,
    photos: ["/niches/watches.webp"],
    sections: (text) => [
      { type: "hero", badge: text(["This week only", "هذا الأسبوع فقط"]), headline: text(["The watch that goes with everything", "ساعة تليق بكل ما تلبس"]), text: text(["A plain white dial, a slim case and a soft leather strap.", "مينا أبيض بسيط، وهيكل رفيع، وسوار جلد ناعم."]) },
      { type: "order", title: text(["Get yours at this price", "احجز ساعتك بهذا السعر"]), note: text(["Fill in your details. You pay when it arrives.", "اكتب بياناتك وادفع عند الاستلام."]) },
      { type: "benefits", hidden: false, title: "", items: [
        { title: text(["Light on the wrist", "خفيفة على المعصم"]), text: text(["You forget you are wearing it.", "تنسى أنك تلبسها."]) },
        { title: text(["Easy to read", "واضحة القراءة"]), text: text(["Thin marks on a clean white dial.", "علامات رفيعة على مينا أبيض نظيف."]) },
        { title: text(["Strap you can change", "سوار سهل التبديل"]), text: text(["Fits any strap of the same width.", "يقبل أي سوار بالعرض نفسه."]) },
      ] },
      { type: "faq", hidden: false, title: text(["Before you order", "قبل أن تطلب"]), items: [orderQuestion, phoneQuestion].map(([question, answer]) => ({ question: text(question), answer: text(answer) })) },
    ],
  },
  beauty: {
    name: ["Daily face cream, 50 ml", "كريم الوجه اليومي، 50 مل"],
    description: ["A light cream for face and neck, for morning and night.", "كريم خفيف للوجه والرقبة، صباحًا ومساءً."],
    price: 42000,
    oldPrice: null,
    photos: ["/niches/beauty.webp", "/niches/flowers.webp", "/niches/hair.webp"],
    sections: (text) => [
      { type: "hero", badge: "", headline: text(["Soft skin, one small habit", "بشرة ناعمة بعادة صغيرة"]), text: text(["A light cream that sinks in quickly and leaves no shine behind.", "كريم خفيف تمتصه البشرة بسرعة ولا يترك لمعة."]) },
      { type: "benefits", hidden: false, title: text(["What is inside", "ماذا بداخله"]), items: [
        { title: text(["Shea butter", "زبدة الشيا"]), text: text(["Keeps dry areas soft through the day.", "تحافظ على نعومة المناطق الجافة طوال اليوم."]) },
        { title: text(["Aloe vera", "الصبار"]), text: text(["Feels cool and calm after washing.", "إحساس بارد ومريح بعد غسل الوجه."]) },
        { title: text(["Almond oil", "زيت اللوز"]), text: text(["A little goes a long way.", "القليل منه يكفي."]) },
      ] },
      { type: "gallery", hidden: false, title: "" },
      { type: "steps", hidden: false, title: text(["Morning and night", "صباحًا ومساءً"]), items: [
        { title: text(["Wash", "اغسلي"]), text: text(["Lukewarm water, then pat dry.", "بماء فاتر ثم جففي برفق."]) },
        { title: text(["Take a little", "خذي القليل"]), text: text(["The size of a pea is enough.", "مقدار حبة بازلاء يكفي."]) },
        { title: text(["Smooth it in", "وزّعيه"]), text: text(["Upwards, from neck to forehead.", "من الرقبة إلى الجبهة لأعلى."]) },
      ] },
      { type: "faq", hidden: false, title: text(["Good to know", "معلومات تهمك"]), items: [
        { question: text(["How long does one jar last?", "كم تكفي العبوة؟"]), answer: text(["About two months if you use it twice a day.", "نحو شهرين مع استخدامه مرتين يوميًا."]) },
        { question: text(orderQuestion[0]), answer: text(orderQuestion[1]) },
      ] },
      { type: "order", title: text(["Start your first jar", "ابدئي بأول عبوة"]), note: "" },
    ],
  },
  gadget: {
    name: ["Wireless over-ear headphones", "سماعة رأس لاسلكية"],
    description: ["Foldable over-ear headphones with a cable in the box.", "سماعة قابلة للطي، ومعها كابل في العلبة."],
    price: 189000,
    oldPrice: 215000,
    photos: ["/niches/electronics.webp"],
    sections: (text) => [
      { type: "hero", badge: "", headline: text(["Quiet, for as long as you need it", "هدوء يدوم قدر ما تحتاج"]), text: text(["Closed cups, soft cushions and a battery made for long days.", "أكواب مغلقة ووسائد ناعمة وبطارية للأيام الطويلة."]) },
      { type: "benefits", hidden: false, title: text(["Made to be worn all day", "مصممة لتلبسها طوال اليوم"]), items: [
        { title: text(["Two devices at once", "جهازان معًا"]), text: text(["Move from laptop to phone without pairing again.", "انتقل من اللابتوب إلى الهاتف دون ربط جديد."]) },
        { title: text(["Buttons you can feel", "أزرار تشعر بها"]), text: text(["Change the volume without looking.", "غيّر الصوت دون أن تنظر."]) },
        { title: text(["Folds flat", "تُطوى بسهولة"]), text: text(["Fits in a small bag.", "تدخل في حقيبة صغيرة."]) },
        { title: text(["Works with a cable", "تعمل بالكابل"]), text: text(["Keep listening when the battery is empty.", "استمر في الاستماع حتى لو فرغت البطارية."]) },
      ] },
      { type: "specs", hidden: false, title: text(["Specifications", "المواصفات"]), items: [
        { label: text(["Battery", "البطارية"]), value: text(["30 hours", "30 ساعة"]) },
        { label: text(["Weight", "الوزن"]), value: text(["250 g", "250 جم"]) },
        { label: text(["Bluetooth", "بلوتوث"]), value: "5.3" },
        { label: text(["Charging", "الشحن"]), value: "USB-C" },
        { label: text(["Charging time", "مدة الشحن"]), value: text(["2 hours", "ساعتان"]) },
        { label: text(["In the box", "داخل العلبة"]), value: text(["Headphones, USB-C cable, 3.5 mm cable", "السماعة، كابل USB-C، كابل 3.5 مم"]) },
      ] },
      { type: "faq", hidden: false, title: text(["Questions", "أسئلة"]), items: [
        { question: text(["Does it work with iPhone and Android?", "هل تعمل مع آيفون وأندرويد؟"]), answer: text(["Yes, with any phone that has Bluetooth.", "نعم، مع أي هاتف به بلوتوث."]) },
        { question: text(orderQuestion[0]), answer: text(orderQuestion[1]) },
      ] },
      { type: "order", title: text(["Order yours", "اطلب سماعتك"]), note: "" },
    ],
  },
  fashion: {
    name: ["White cotton shirt", "قميص قطن أبيض"],
    description: ["Regular fit, full buttons, one chest pocket. Machine wash at 30°.", "قصة عادية، أزرار كاملة، وجيب واحد. يُغسل في الغسالة على 30 درجة."],
    price: 65000,
    oldPrice: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    photos: ["/niches/menswear.webp", "/niches/fashion.webp", "/niches/modest.webp", "/niches/streetwear.webp"],
    sections: (text) => [
      { type: "hero", badge: text(["New this season", "جديد هذا الموسم"]), headline: text(["One shirt, every day of the week", "قميص واحد لكل أيام الأسبوع"]), text: "" },
      { type: "gallery", hidden: false, title: "" },
      { type: "benefits", hidden: false, title: text(["The details", "التفاصيل"]), items: [
        { title: text(["Cotton", "قطن"]), text: text(["Soft from the first wear.", "ناعم من أول مرة."]) },
        { title: text(["Regular fit", "قصة عادية"]), text: text(["Room to move, never baggy.", "مريح في الحركة دون اتساع زائد."]) },
        { title: text(["Easy care", "سهل العناية"]), text: text(["Machine wash, light iron.", "غسالة عادية وكي خفيف."]) },
      ] },
      { type: "order", title: text(["Choose your size", "اختر مقاسك"]), note: text(["Not sure? Take your usual size.", "محتار؟ خذ مقاسك المعتاد."]) },
      { type: "faq", hidden: false, title: text(["Size and delivery", "المقاس والتوصيل"]), items: [orderQuestion, phoneQuestion].map(([question, answer]) => ({ question: text(question), answer: text(answer) })) },
    ],
  },
  "home-kitchen": {
    name: ["Enamel cast-iron pot, 24 cm", "حلة حديد زهر مطلية، 24 سم"],
    description: ["A heavy pot with a lid, for stove and oven.", "حلة ثقيلة بغطاء، للبوتاجاز والفرن."],
    price: 245000,
    oldPrice: 290000,
    photos: ["/niches/kitchen.webp", "/niches/grocery.webp", "/niches/home.webp"],
    sections: (text) => [
      { type: "hero", badge: "", headline: text(["Dinner that does not stick, burn or wait", "عشاء لا يلتصق ولا يحترق"]), text: text(["One heavy pot that holds its heat from the stove to the table.", "حلة واحدة ثقيلة تحتفظ بحرارتها من البوتاجاز إلى السفرة."]) },
      { type: "story", hidden: false, title: text(["Thin pots burn in the middle", "الحلل الرفيعة تحرق من الوسط"]), text: text(["The centre gets too hot while the sides stay cold, so you stand and stir. Then you scrub.", "الوسط يسخن أكثر من اللازم والأطراف باردة، فتقف وتقلّب، ثم تقف وتدعك."]), photo: null },
      { type: "benefits", hidden: false, title: text(["A heavy base fixes it", "القاعدة الثقيلة هي الحل"]), items: [
        { title: text(["Even heat", "حرارة متساوية"]), text: text(["Rice and stews cook the same all over.", "الأرز والطواجن تستوي بالتساوي."]) },
        { title: text(["Easy to wash", "سهلة الغسيل"]), text: text(["Smooth enamel inside, a soft sponge is enough.", "طلاء أملس من الداخل تكفيه إسفنجة ناعمة."]) },
        { title: text(["Stove, oven, table", "بوتاجاز وفرن وسفرة"]), text: text(["Cook and serve in the same pot.", "اطبخ وقدّم في الحلة نفسها."]) },
      ] },
      { type: "steps", hidden: false, title: text(["How it works", "طريقة الاستخدام"]), items: [
        { title: text(["Warm it slowly", "سخّنها بهدوء"]), text: text(["Low heat for three minutes.", "نار هادئة ثلاث دقائق."]) },
        { title: text(["Add everything", "أضف المكونات"]), text: text(["A little oil first, then the food.", "القليل من الزيت ثم الطعام."]) },
        { title: text(["Put the lid on", "ضع الغطاء"]), text: text(["Leave it. The heat does the work.", "اتركها، والحرارة تكمل الباقي."]) },
      ] },
      { type: "gallery", hidden: false, title: "" },
      { type: "order", title: text(["Bring it home", "اطلبها لبيتك"]), note: "" },
      { type: "faq", hidden: false, title: text(["Questions", "أسئلة"]), items: [
        { question: text(["Does it work on induction?", "هل تعمل على الحث؟"]), answer: text(["Yes, and on gas and electric too.", "نعم، وعلى الغاز والكهرباء أيضًا."]) },
        { question: text(orderQuestion[0]), answer: text(orderQuestion[1]) },
      ] },
    ],
  },
  story: {
    name: ["Hand-thrown clay bowl", "طبق فخار مشغول باليد"],
    description: ["About 16 cm wide. Each one is a little different.", "عرضه نحو 16 سم، وكل قطعة تختلف قليلًا عن الأخرى."],
    price: 38000,
    oldPrice: null,
    photos: ["/niches/handmade.webp", "/niches/coffee.webp", "/niches/plants.webp"],
    sections: (text) => [
      { type: "hero", badge: "", headline: text(["I make every bowl on the same old wheel", "أصنع كل طبق على الدولاب القديم نفسه"]), text: text(["No two are the same, and that is the point.", "لا يتشابه طبقان، وهذا أجمل ما فيها."]) },
      { type: "story", hidden: false, title: text(["How it began", "كيف بدأت"]), text: text(["I learned this from my father, in a small room behind the house.\n\nFirst you learn to keep the clay in the middle. That takes longer than you think. Then you learn to stop, because a bowl can be finished before you are.\n\nToday I still work alone. I shape in the morning, leave the pieces to dry in the shade, and fire them at the end of the week.", "تعلمت هذه الصنعة من أبي، في غرفة صغيرة خلف البيت.\n\nأول ما تتعلمه أن تُبقي الطين في المنتصف، وهذا يأخذ وقتًا أطول مما تظن. ثم تتعلم متى تتوقف، فالطبق قد يكتمل قبل أن تنتهي أنت.\n\nما زلت أعمل وحدي. أشكّل القطع في الصباح، وأتركها تجف في الظل، وأحرقها في نهاية الأسبوع."]), photo: null },
      { type: "gallery", hidden: false, title: "" },
      { type: "benefits", hidden: false, title: text(["What you get", "ما الذي يصلك"]), items: [
        { title: text(["Food-safe glaze", "طلاء آمن للطعام"]), text: text(["Use it every day, hot or cold.", "استخدمه كل يوم للساخن والبارد."]) },
        { title: text(["Heavy enough to stay put", "ثقيل فلا يتحرك"]), text: text(["It sits flat on the table.", "يثبت على السفرة."]) },
        { title: text(["Wrapped by hand", "مغلّف باليد"]), text: text(["In thick paper, in a strong box.", "بورق سميك داخل علبة قوية."]) },
      ] },
      { type: "faq", hidden: false, title: text(["People ask me", "يسألونني"]), items: [
        { question: text(["Can it go in the microwave?", "هل يدخل الميكروويف؟"]), answer: text(["Yes. Just let it cool before you wash it.", "نعم، واتركه يبرد قبل غسله."]) },
        { question: text(orderQuestion[0]), answer: text(orderQuestion[1]) },
      ] },
      { type: "order", title: text(["Ask me for one", "اطلب واحدًا مني"]), note: text(["I pack it myself and call you before it leaves.", "أغلفه بنفسي وأتصل بك قبل أن يخرج."]) },
    ],
  },
};

export function samplePage(template: PageTemplate, theme: PageTheme, locale: StoreLocale): PublicPage {
  const sample = samples[template];
  const text = ([en, ar]: Pair) => (locale === "ar" ? ar : en);

  return {
    id: "sample",
    slug: "sample",
    url: "",
    name: text(sample.name),
    template,
    theme,
    accent: null,
    locale,
    currency: "EGP",
    deliveryFee: 6000,
    shipping: readyShipping,
    showWhatsapp: true,
    sections: sample.sections(text),
    pixels: noPixels,
    product: {
      name: text(sample.name),
      description: text(sample.description),
      price: sample.price,
      oldPrice: sample.oldPrice,
      sizes: sample.sizes ?? [],
      photos: sample.photos,
      soldOut: false,
    },
    whatsapp: "+201000000000",
    store: null,
  };
}
