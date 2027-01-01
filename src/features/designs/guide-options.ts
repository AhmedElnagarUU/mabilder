// What every choice of a design really draws on the page. Keep in step with storefront/styles.
import type { DesignSection, StoreDesign } from "../stores/design";

type Choice = keyof Pick<
  StoreDesign,
  "fonts" | "header" | "hero" | "categories" | "cards" | "grid" | "photoRatio" | "corners" | "spacing" | "photoFit"
>;

export const optionGuide: { [Name in Choice]: Record<StoreDesign[Name], string> } = {
  fonts: {
    fashion: "Light, elegant serif headings (Cormorant Garamond with Jost; Arabic: Noto Naskh). Clothes, bags, perfume, jewellery.",
    didone: "High-contrast magazine serif (Playfair Display with DM Sans; Arabic: El Messiri). Evening wear, leather, candles.",
    literary: "Quiet book serif (Newsreader with Instrument Sans; Arabic: Markazi). Homeware, plants, books, handmade things.",
    soft: "Warm rounded serif (Fraunces with DM Sans; Arabic: Alexandria). Beauty, cakes, chocolate, baby goods.",
    clean: "Plain modern sans (Instrument Sans; Arabic: IBM Plex Sans). Suits everything.",
    grotesk: "Firm, tight sans (Hanken Grotesk; Arabic: heavy Almarai). Menswear, shoes, coffee, studios.",
    geometric: "Round geometric sans (Outfit; Arabic: Alexandria). Beauty, gifts, light modern shops.",
    tech: "Precise sans (Manrope; Arabic: Readex). Electronics, phones, car goods.",
    sport: "Wide CAPITALS (Archivo; Arabic: heavy Cairo). Sportswear and streetwear; keep headlines short.",
    rounded: "Friendly rounded sans (Rubik). Children, pets, grocery, everyday shops.",
    condensed: "Narrow, heavy sans (Archivo; Arabic: heavy Cairo). Tools, car goods, trade shops.",
  },
  header: {
    classic: "Store name at the start, category links beside it on wide screens, cart at the end, a thin rule under.",
    centered: "Store name in the middle, links at the start, cart at the end, a thin rule under. Calm and formal.",
    overlay: "With the cover, hang, poster and inset heroes the header lies in white over the photo, with window and melt in the ink colour; with any other hero it is a centred header with a rule.",
    band: "A full band in the accent colour, name in the middle. Strong, for trade shops; only with an accent you want across the whole page.",
    boxed: "A light rounded panel floating above the page, name at the start. Soft and friendly.",
  },
  hero: {
    cover: "The cover photo fills the first screen, headline, tagline and button in white on its darkened lower part. The strongest choice with a good large photo that has calm space.",
    split: "RETIRED, refused for new designs.",
    card: "The cover photo as a rounded card set into the page, words inside it. Friendly.",
    editorial: "A large headline on the page, a short text and link to the side, then the cover photo wide. Magazine calm.",
    duo: "RETIRED, refused for new designs.",
    wordmark: "The store name across the full width, then the cover photo and the words. For short names.",
    product: "One product large on the soft colour with its price and a button: the featured section's product, else the first in stock. NEEDS a product with a good photo.",
    alone: "One product very large, its photo fading into the page under a huge headline, name, price and button at its foot. Best when the product is photographed on a plain background. NEEDS a product with a photo.",
    shelf: "Headline on the page, then one wide photo from edge to edge. Works with most photos, also ordinary ones.",
    window: "The cover photo fills the screen and the page colour lies like light over the side with the words; the products stand on its lower edge. For a photo with an empty wall or sky at the top.",
    words: "No photo: headline, short line and button, then the goods at once. The safe choice when there is no good large photo.",
    melt: "A huge headline on the page colour and the cover photo fading into it. Best when the photo's background is close to the page colour.",
    hang: "The cover photo hangs from the top and fades into the page, words centred under it. Cheerful; good with most photos.",
    fade: "The whole cover photo, its foot fading into the page, words under it on phones and over its start side on wide screens. Strong on dark pages with dark photos.",
    poster: "The cover photo with giant words across its lower edge. Loud: games, streetwear, sport. Headline of 2 to 4 short words.",
    inset: "The cover photo with rounded corners and a little page around it, white words at its foot. For landscapes and rooms.",
    sheet: "A heavy headline, one product shown whole, then a ruled line with its name, price and button, like a parts catalogue. NEEDS a product with a photo.",
  },
  categories: {
    tiles: "Upright photo tiles with the name under. The safe choice for clothes and rooms.",
    circles: "Small round photos with the name under. For many categories and things that sit in the middle of their photo.",
    arches: "Upright photos with an arched top. Quiet and warm.",
  },
  cards: {
    clean: "Photo, then name and price at the start side. Nothing else.",
    centered: "Name and price centred under the photo, the name in the heading type. Fashion and precious things.",
    framed: "Photo and text inside one thin-bordered panel. Tidy for mixed photos.",
    quick: "Name and price with a small accent plus button. For everyday goods bought often.",
    line: "Name at the start and price at the end of one line. Tidy, modern.",
    arched: "Photos with an arched top, name and price on one line. Parties, flowers, gifts.",
    blocks: "Name and price on blocks that take turns in soft and the accent. Bright; only with the tiles grid and two cheerful colours.",
    overlay: "Name and price in white on a dark shade at the foot of the photo. Only with strong, full photos.",
  },
  grid: {
    even: "Equal tiles: two on phones, three on tablets, four on wide screens. The normal choice.",
    lead: "The first product larger, the rest even. Put your best photo first.",
    large: "One product per row on phones, three on wider screens. For few products.",
    rail: "One row the customer swipes sideways. NEEDS 4 or more products.",
    mosaic: "Tiles in full rows: some are twice as wide, so no row has a hole. Good for any number of products.",
    tiles: "Like mosaic, from edge to edge without space between. Strong photos only.",
    ruled: "Equal tiles from edge to edge with thin lines between, and the number of products above. Orderly: uniforms, stationery, basics.",
    wall: "Products hang in gold and black frames of different sizes. ONLY for art, prints, photos and mirrors. Ignores cards.",
    stagger: "Tiles at different heights. Calm, for few precious things.",
    list: "One product per line with a small photo, a short text and the price, and a box that is ticked when it is in the cart. For kits and everyday goods. Ignores cards.",
    rows: "Ruled lines with a small photo on phones, three columns on wide screens, like a parts catalogue. Ignores cards.",
  },
  photoRatio: {
    tall: "3:4 product photos. People wearing clothes, bottles.",
    portrait: "4:5 product photos. Suits most shops.",
    square: "1:1 product photos. Food, cosmetics, electronics, square originals.",
  },
  corners: {
    square: "Sharp corners: printed, serious.",
    soft: "Slightly rounded: neutral.",
    round: "Very round photos and pill buttons: soft, young.",
  },
  spacing: {
    compact: "Parts close together: many goods.",
    normal: "Ordinary air.",
    airy: "A lot of space: few, expensive or quiet things.",
  },
  photoFit: {
    fill: "Photos are cropped to fill their tile. For upright photos, people, rooms. It cuts off wide goods photographed on white.",
    whole: "All of the product is shown on a white tile. For a mix of photos taken on white.",
    melt: "All of the product is shown, and a white photo background blends into a pale tile from the soft colour. ONLY when almost every product photo has a pure white background; ugly for photos taken in a room.",
  },
};

export const sectionGuide: Record<DesignSection["type"], string> = {
  products: "The product list (in your grid and cards) with category buttons. Exactly once.",
  categories: "Photo links to the categories, each filtering the list. NEEDS 2 or more categories.",
  featured: "One product large with its description, price and a button. Needs its productId from the facts.",
  story: "A band in the soft colour: title, up to 600 characters of the seller's true story, one optional photo.",
  banner: "A wide photo with a title, an optional short line and a shop button. Needs a real photo URL from the seller.",
  gallery: "2 to 8 of the seller's own photos (place, work, materials) in an even grid. Only real photo URLs the seller gave.",
  statement: "One sentence, large, on a band in the soft colour.",
  ticker: "A moving line of 2 to 6 very short true facts (material, town, how it is made). Use rarely.",
  questions: "Questions customers really ask, each opening to the seller's answer. Never write an answer the seller did not give.",
};
