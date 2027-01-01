// The parts a store look is built from. A store without a design uses a ready one.
import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";
import { isNichePhoto } from "./niches";

export const designFonts = [
  "fashion", "didone", "literary", "soft", "clean", "grotesk", "geometric", "tech", "sport", "rounded", "condensed",
] as const;
export const designHeaders = ["classic", "centered", "overlay", "boxed", "band"] as const;
export const designHeroes = [
  "cover", "split", "card", "editorial", "duo", "wordmark", "product",
  "alone", "shelf", "window", "words", "melt", "hang", "fade", "poster", "inset", "sheet",
] as const;
// Stores that have one of these keep it. Nobody is offered them any more.
export const retiredHeroes: readonly (typeof designHeroes)[number][] = ["split", "duo"];
export const offeredHeroes = designHeroes.filter((hero) => !retiredHeroes.includes(hero));
// These draw one product instead of the cover photo.
export const productHeroes: readonly (typeof designHeroes)[number][] = ["product", "alone", "sheet"];
export const designCategories = ["tiles", "circles", "arches"] as const;
export const designCards = ["clean", "centered", "framed", "quick", "overlay", "line", "arched", "blocks"] as const;
export const designGrids = ["even", "lead", "large", "rail", "mosaic", "tiles", "ruled", "wall", "stagger", "list", "rows"] as const;
export const designPhotoRatios = ["tall", "portrait", "square"] as const;
export const designCorners = ["square", "soft", "round"] as const;
export const designSpacings = ["compact", "normal", "airy"] as const;
export const designPhotoFits = ["fill", "whole", "melt"] as const;

export const MAX_DESIGN_SECTIONS = 8;

const colorSchema = z.string().trim().toLowerCase().regex(/^#[0-9a-f]{6}$/, "Use a colour like #1a2b3c.");
const photoSchema = z.string().trim().max(2000).refine((url) => isSafeImageUrl(url) || isNichePhoto(url), "Use an http(s) image URL.");
const titleSchema = z.string().trim().min(1).max(80);
const sectionTitle = titleSchema.optional().describe("The seller's own heading, in the store language; left out: a plain default");
const hidden = z.literal(true).optional().describe("Switched off by the seller: kept, but not shown");
const productIdSchema = z.string().trim().min(1).max(40);

export const designSectionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("products"), title: sectionTitle }).strict(),
  z.object({ type: z.literal("categories"), title: sectionTitle, hidden }).strict(),
  z.object({ type: z.literal("featured"), title: sectionTitle, productId: productIdSchema.describe("A product id from the facts"), hidden }).strict(),
  z
    .object({
      type: z.literal("story"),
      title: titleSchema,
      text: z.string().trim().min(1).max(600).describe("A true story in the seller's words"),
      photoUrl: photoSchema.optional().describe("A photo the seller owns"),
      hidden,
    })
    .strict(),
  z
    .object({
      type: z.literal("banner"),
      title: titleSchema,
      text: z.string().trim().min(1).max(160).optional(),
      photoUrl: photoSchema.describe("A photo the seller owns"),
      hidden,
    })
    .strict(),
  z.object({ type: z.literal("gallery"), title: sectionTitle, photoUrls: z.array(photoSchema).min(2).max(8), hidden }).strict(),
  z.object({ type: z.literal("statement"), text: z.string().trim().min(1).max(160), hidden }).strict(),
  z.object({ type: z.literal("ticker"), items: z.array(z.string().trim().min(1).max(40)).min(2).max(6), hidden }).strict(),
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
      hidden,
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
        accent: colorSchema.describe("Buttons and links"),
        soft: colorSchema.describe("Quiet second page colour: photo tiles and full-width bands"),
      })
      .strict(),
    fonts: z.enum(designFonts).describe("Font pair; see the guide"),
    header: z.enum(designHeaders).describe("Top of every page; see the guide"),
    hero: z.enum(designHeroes).describe("First screen of the home page; see the guide"),
    categories: z.enum(designCategories).describe("Shape of the category links; see the guide"),
    cards: z.enum(designCards).describe("How one product looks in the list; see the guide"),
    grid: z.enum(designGrids).describe("How the products are laid out; see the guide"),
    photoRatio: z.enum(designPhotoRatios).describe("Shape of product photos; see the guide"),
    corners: z.enum(designCorners).describe("Corners of photos, panels and buttons; see the guide"),
    spacing: z.enum(designSpacings).describe("Air between parts; see the guide"),
    photoFit: z
      .enum(designPhotoFits)
      .default("fill")
      .describe("fill crops photos to the frame; whole shows all of the product on white; melt blends a white photo background into the soft colour"),
    button: z.string().trim().min(1).max(30).optional().describe("Words of the button on the first screen; left out: a plain default"),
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
  "fonts", "header", "hero", "categories", "cards", "grid", "photoRatio", "corners", "spacing",
] as const;
export type DesignChoices = Pick<StoreDesign, (typeof designChoiceNames)[number]> & { accent: string };
export type DesignPalette = StoreDesign["palette"];
export type DesignSection = z.infer<typeof designSectionSchema>;
