// Phrases a design may not use. Written as they are read; matching ignores case, Arabic marks and alef forms.
// Each is a whole phrase on purpose, so honest text such as "best before" or "seamless leggings" passes.

export const wornPhrases = [
  "elevate", "elevates", "elevating your", "timeless elegance", "crafted with love", "crafted with care",
  "crafted with passion", "made with love", "curated collection", "carefully curated", "discover our", "discover the",
  "unleash", "unlock your", "embark on", "redefine", "redefines", "redefining", "where style meets",
  "where quality meets", "where tradition meets", "where elegance meets", "meets elegance", "more than just",
  "your one stop", "one stop shop", "look no further", "game changer", "next level", "second to none",
  "a world of", "experience the difference", "welcome to our store", "welcome to our shop", "shop with confidence",
  "quality you can trust", "seamless experience", "seamless shopping", "effortless elegance", "effortless style",
  "tapestry of", "a testament to", "in today's world", "stand out from the crowd", "unparalleled", "exquisite",
  "indulge in", "transform your", "perfect blend of",

  "ارتقِ", "ارتق بأناقتك", "اكتشف عالم", "اكتشفي عالم", "اكتشف تشكيلتنا", "اكتشفي تشكيلتنا", "عالم من الأناقة",
  "أناقة لا مثيل لها", "لا مثيل له", "لا مثيل لها", "صنع بحب", "مصنوع بحب", "مصنوعة بحب", "بكل حب", "بعناية فائقة",
  "تجربة تسوق فريدة", "تجربة تسوق لا تنسى", "حيث تلتقي", "وجهتك المثالية", "وجهتك الأولى", "أطلق العنان",
  "أطلقي العنان", "أناقة خالدة", "لمسة من الفخامة", "لمسة من السحر", "جودة لا تضاهى", "لا يعلى عليها",
  "لا يعلى عليه", "أكثر من مجرد", "مرحبا بكم في متجرنا", "مختارة بعناية", "منتقاة بعناية",
];

// Things nobody can check: how many buy, being first, ratings, prizes, returns the store does not offer.
export const claimPhrases = [
  "happy customers", "happy clients", "trusted by", "thousands of customers", "thousands of happy",
  "thousands of orders", "thousands of women", "number one store", "number one shop", "number one brand",
  "number one choice", "number one destination", "the best in", "best quality", "best price", "best prices",
  "best seller", "best sellers", "bestseller", "bestsellers", "best selling", "best store", "best shop",
  "best brand", "best choice", "best value", "best products", "best selection", "we are the best", "we're the best",
  "top rated", "highly rated", "five star", "five stars", "5 star", "5 stars", "award winning", "award winner",
  "winner of", "free return", "free returns", "free exchange", "money back guarantee", "satisfaction guaranteed",

  "عملاء سعداء", "آلاف العملاء", "آلاف الزبائن", "يثق بنا", "أفضل جودة", "أفضل سعر", "أفضل الأسعار", "أفضل متجر",
  "أفضل محل", "أفضل ماركة", "أفضل المنتجات", "الأفضل في", "نحن الأفضل", "الأكثر مبيعا", "الأعلى تقييما", "رقم 1 في",
  "رقم واحد في", "المتجر رقم 1", "الخيار الأول", "خمس نجوم", "5 نجوم", "حائز على جائزة", "حائزة على جائزة",
  "إرجاع مجاني", "استرجاع مجاني", "استبدال مجاني", "ضمان استرداد", "استرداد أموالك",
];

// Refused only while no product has an old price: then there is no discount to speak of.
export const discountPhrases = [
  "discount", "discounts", "discounted", "on sale", "big sale", "sale now", "% off", "percent off", "half price",
  "clearance",

  "خصم", "خصومات", "تخفيض", "تخفيضات", "تنزيلات", "نصف السعر",
];

// Claims that need a pattern: a number before "customers", "#1", "best ... in Cairo".
export const claimPatterns = [
  /\d\s*\+?\s*(happy\s)?(customers|clients|orders|buyers)\b/u,
  /(^|\s)#\s?1(\s|$)/u,
  // "best worn in winter" and "best before" are advice, not a claim.
  /\bbest (?!before|worn|served|kept|stored|used|enjoyed|washed|eaten)\p{L}+ in \p{L}+/u,
  /\d\s*(عميل|عميلة|زبون|طلب ناجح)(\s|$)/u,
];
