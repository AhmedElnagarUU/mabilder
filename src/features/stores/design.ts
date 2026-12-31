// The parts a store look is built from. A store without a design uses its ready style as it is.
import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";

export const designFonts = [
  "couture", "playful", "luxe", "poster", "wide", "bookish", "future", "heritage", "friendly", "archive", "deco",
  "kufi", "retro",
] as const;
export const designHeaders = ["line", "pill", "centered", "masthead", "bar"] as const;
export const designHeroes = [
  "editorial", "blocks", "cinema", "poster", "split", "frame", "collage", "product", "index",
] as const;
export const designCards = ["caption", "sticker", "boxed", "overlay", "plain", "tag"] as const;
export const designGrids = ["staggered", "color-blocks", "spotlight", "even", "rail", "mosaic", "catalog"] as const;
export const designCorners = ["square", "soft", "round"] as const;
export const designLines = ["none", "hair", "bold"] as const;
export const designSpacings = ["compact", "normal", "airy"] as const;
export const designTextures = ["none", "grain", "dots", "stripes", "checks"] as const;
export const designPhotoShapes = ["plain", "arch", "circle", "cut"] as const;
export const designPhotoFits = ["fill", "whole", "melt"] as const;

export const MAX_DESIGN_SECTIONS = 8;

const colorSchema = z.string().trim().toLowerCase().regex(/^#[0-9a-f]{6}$/, "Use a colour like #1a2b3c.");
const photoSchema = z.string().trim().max(2000).refine(isSafeImageUrl, "Use an http(s) image URL.");
const titleSchema = z.string().trim().min(1).max(80);
const sectionTitle = titleSchema.optional().describe("The seller's own heading, in the store language; left out: a plain default");
const productIdSchema = z.string().trim().min(1).max(40);

export const designSectionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("products"), title: sectionTitle }).strict(),
  z.object({ type: z.literal("categories"), title: sectionTitle }).strict(),
  z.object({ type: z.literal("featured"), title: sectionTitle, productId: productIdSchema.describe("A product id from the facts") }).strict(),
  z
    .object({
      type: z.literal("story"),
      title: titleSchema,
      text: z.string().trim().min(1).max(600).describe("A true story in the seller's words"),
      photoUrl: photoSchema.optional().describe("A photo the seller owns"),
    })
    .strict(),
  z.object({ type: z.literal("gallery"), title: sectionTitle, photoUrls: z.array(photoSchema).min(2).max(8) }).strict(),
  z.object({ type: z.literal("statement"), text: z.string().trim().min(1).max(160) }).strict(),
  z.object({ type: z.literal("ticker"), items: z.array(z.string().trim().min(1).max(40)).min(2).max(6) }).strict(),
  z
    .object({
      type: z.literal("questions"),
      title: titleSchema,
      items: z
        .array(
          z.object({ question: z.string().trim().min(1).max(120), answer: z.string().trim().min(1).max(500) }).strict(),
        )
        .min(1)
        .max(8),
    })
    .strict(),
]);

export const storeDesignSchema = z
  .object({
    name: z.string().trim().min(2).max(40).describe("A short name the seller will recognise this design by"),
    palette: z
      .object({
        background: colorSchema.describe("Page colour"),
        ink: colorSchema.describe("Text colour, contrast with background at least 7:1"),
        accent: colorSchema.describe("Buttons, footer and some blocks"),
        highlight: colorSchema.describe("Second colour: large blocks, badges, tags"),
      })
      .strict(),
    fonts: z.enum(designFonts).describe("Font pair; see the guide"),
    header: z.enum(designHeaders).describe("Top of every page; see the guide"),
    hero: z.enum(designHeroes).describe("First screen of the home page; see the guide"),
    cards: z.enum(designCards).describe("How one product looks in the list; see the guide"),
    grid: z.enum(designGrids).describe("How the products are laid out; see the guide"),
    corners: z.enum(designCorners).describe("Corners of photos, panels and buttons; see the guide"),
    lines: z.enum(designLines).describe("Thickness of rules and borders; see the guide"),
    spacing: z.enum(designSpacings).describe("Air between parts; see the guide"),
    texture: z.enum(designTextures).describe("Faint pattern on flat colour blocks; see the guide"),
    photoShape: z.enum(designPhotoShapes).describe("Outline of product photos; see the guide"),
    photoFit: z
      .enum(designPhotoFits)
      .default("fill")
      .describe("fill crops photos to the frame; whole shows all of the product on white; melt blends a white photo background into the store colour"),
    sections: z
      .array(designSectionSchema)
      .min(1)
      .max(MAX_DESIGN_SECTIONS)
      .refine((sections) => sections.filter((section) => section.type === "products").length === 1, {
        message: "Use the products section exactly once.",
      })
      .describe("The home page under the first screen, in order; the products section exactly once"),
  })
  .strict();

export type StoreDesign = z.infer<typeof storeDesignSchema>;

// The parts a design picks by name, which is what two designs are compared by.
// photoFit is left out: it follows from the seller's photos, not from taste.
export const designChoiceNames = [
  "fonts", "header", "hero", "cards", "grid", "corners", "lines", "spacing", "texture", "photoShape",
] as const;
export type DesignChoices = Pick<StoreDesign, (typeof designChoiceNames)[number]> & { accent: string };
export type DesignPalette = StoreDesign["palette"];
export type DesignSection = z.infer<typeof designSectionSchema>;
