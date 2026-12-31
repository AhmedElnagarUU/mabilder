// What every choice of a design really draws on the page. Keep in step with storefront/styles.
import type { DesignSection, StoreDesign } from "../stores/design";

type Choice = keyof Pick<
  StoreDesign,
  "fonts" | "header" | "hero" | "cards" | "grid" | "corners" | "lines" | "spacing" | "texture" | "photoShape" | "photoFit"
>;

export const optionGuide: { [Name in Choice]: Record<StoreDesign[Name], string> } = {
  fonts: {
    couture: "Thin, elegant serif (Cormorant; Arabic: classic Amiri naskh). Quiet fashion. Very common on machine pages: pick it only for a real reason.",
    playful: "Fat rounded letters, also in Arabic (Baloo). Children, sweets, gifts, anything that should feel soft and loud.",
    luxe: "High-contrast serif with hair-thin strokes (Bodoni; Arabic: El Messiri). Perfume, jewellery, evening wear.",
    poster: "Very tall condensed CAPITALS (Anton; Arabic: heavy Lalezar). Market signs, streetwear, food. Short headlines look huge.",
    wide: "Extremely wide heavy letters (Syne; Arabic: Alexandria). Design objects, modern studios. Keep headline words short.",
    bookish: "Warm sturdy serif (Young Serif; Arabic: Noto Naskh). Books, food, ceramics, things made slowly.",
    future: "Wide round geometric (Unbounded; Arabic: Alexandria). Tech, sportswear, new things.",
    heritage: "Sharp old-style serif (Gloock) with hand-written Ruqaa in Arabic. Family trades, inherited recipes, traditional goods.",
    friendly: "Chunky contemporary sans (Bricolage; Arabic: Readex). Everyday shops that talk plainly.",
    archive: "Typewriter headings (IBM Plex Mono and Plex Arabic). Workshops, parts, stationery, numbered or one-of-a-kind stock.",
    deco: "Thin tall CAPITALS of the 1920s (Italiana); in Arabic a round, bouncy face (Marhey). Cosmetics, accessories, vintage glamour.",
    kufi: "Geometric Kufic for Arabic and Latin (Reem Kufi). Architectural and calm; very good for Arabic-first shops.",
    retro: "Fat 1970s serif (Caprasimo; Arabic: Lemonada). Coffee, second-hand, nostalgic goods.",
  },
  header: {
    line: "Store name at the start in display type, cart at the end, a thin rule under. Quiet, suits everything.",
    pill: "Name and cart inside a floating rounded capsule with a border, the cart an accent-coloured pill. Cheerful.",
    centered: "Name centred in small spaced capitals, cart at the end. Calm and formal; for short names.",
    masthead: "A small top line (cash on delivery, cart), then the store name HUGE across the whole width over a double rule, like a newspaper. For names of one to three words.",
    bar: "A solid bar in the accent colour, the name large on it, the cart in a contrasting block. Bold, like a shop sign.",
  },
  hero: {
    editorial: "Magazine page: big headline, the cover photo tall and pushed to one side, tagline under a thin rule with a small text link. Works without a cover (then the headline is huge).",
    blocks: "A rounded block in the accent colour with headline, tagline and button. Beside it the cover as a square, or without a cover two shapes: a circle with the delivery price and a box saying cash on delivery. Cheerful.",
    cinema: "The cover photo fills the whole first screen and fades into the page; headline centred on it. NEEDS a cover_url with atmosphere and space for text; a plain product shot looks washed out.",
    poster: "The whole first screen is one flat highlight colour with the headline in giant type, the delivery facts in the corners, product count, tagline and a big dark button. Needs no photo. For one strong short sentence.",
    split: "Half photo, half highlight colour; the headline sits in boxes crossing the edge between them. NEEDS a cover_url (upright photo).",
    frame: "Headline, then the cover photo in an arched frame off centre with a block of highlight colour behind it, and the tagline as a large caption. NEEDS a cover_url of one thing or one person. Slow and personal.",
    collage: "Three product photos of different sizes overlapping, the headline on an accent block across them. NEEDS 3 products with photos. Shows variety.",
    product: "One product huge beside an accent panel with headline, its name, price and a button. Uses the featured section's product, else the first in stock. For a shop with one signature piece.",
    index: "Huge headline, then a numbered list (01, 02, ...) of the categories, or else products, in large type, with a photo beside it. A table of contents. Best with 3 to 6 categories.",
  },
  cards: {
    caption: "Tall photo, a thin rule, name and price under it, at the start side. Editorial.",
    sticker: "Square photo with the price on a tilted round sticker over its corner, bold name below. Market stall, playful.",
    boxed: "Photo in a thin frame like a print, name and price centred below. Gallery, precious things.",
    overlay: "Name and price on a solid light label inside the bottom of the photo. Tight and photo-first.",
    plain: "Photo, then name and price on one line. Nothing else; lets strong photos speak.",
    tag: "Price hanging from the photo on a tilted paper tag in the highlight colour, name below. Handmade, second-hand, boutique.",
  },
  grid: {
    staggered: "Two columns with every second one lower; on wide screens wide and narrow in turn. Editorial rhythm. 2 to 20 products.",
    "color-blocks": "Two to four columns, each photo inside a padded block tinted from your colours. Colourful; good with sticker cards.",
    spotlight: "One large product per row on phones, three centred on wide screens. For FEW, precious products; with 20 the page gets very long.",
    even: "Calm equal grid, two on phones, four on wide screens. Good for many products.",
    rail: "One row the customer swipes sideways, like a rail of clothes. NEEDS 4 or more products.",
    mosaic: "Mixed sizes: some photos very large, others in small pairs. NEEDS 4 or more products and good photos.",
    catalog: "Numbered rows with a small square photo, name and price, like a printed price list. For many items bought by name (food, parts, stationery, refills). Photos are small.",
  },
  corners: {
    square: "Sharp corners: printed, serious.",
    soft: "Slightly rounded: neutral.",
    round: "Very round photos and pill buttons: soft, young.",
  },
  lines: {
    none: "No rules or borders: open and soft.",
    hair: "Thin fine rules.",
    bold: "Thick 3px lines in the text colour: graphic, like a poster or a form.",
  },
  spacing: {
    compact: "Parts close together: a busy market, many goods.",
    normal: "Ordinary air.",
    airy: "A lot of space: few, expensive or quiet things.",
  },
  texture: {
    none: "Flat colour.",
    grain: "Faint paper grain on the coloured blocks and footer.",
    dots: "Faint dot pattern.",
    stripes: "Faint thin diagonal stripes, like a wrapping or an awning.",
    checks: "Faint checks, like a tablecloth.",
  },
  photoShape: {
    plain: "Rectangles (rounded as the corners say).",
    arch: "Product photos with an arched top, like a doorway or a niche.",
    circle: "Round product photos. Crops hard: only when each thing sits in the middle of its photo.",
    cut: "Two corners cut off, like a swing tag or a ticket.",
  },
  photoFit: {
    fill: "Photos are cropped to fill their frame. For upright photos, people, rooms. It cuts off wide goods photographed on white.",
    whole: "All of the product is shown on a white tile. For a mix of photos taken on white.",
    melt: "All of the product is shown, and a white photo background blends into a light version of the highlight colour. ONLY when almost every product photo has a pure white background; ugly for photos taken in a room.",
  },
};

export const sectionGuide: Record<DesignSection["type"], string> = {
  products: "The product list (in your grid and cards) with category buttons. Exactly once.",
  categories: "Large photo tiles of the categories, each filtering the list. NEEDS 2 or more categories.",
  featured: "One product very large with its description, price and a button. Needs its productId from the facts.",
  story: "A full-width band in the highlight colour: big title, up to 600 characters of the seller's true story, one optional photo.",
  gallery: "2 to 8 of the seller's own photos (place, work, materials) in an uneven mosaic. Only real photo URLs the seller gave.",
  statement: "One sentence, huge, on a full band in the accent colour.",
  ticker: "A moving strip of 2 to 6 very short true facts (material, town, how it is made).",
  questions: "Questions customers really ask, each opening to the seller's answer. Never write an answer the seller did not give.",
};
