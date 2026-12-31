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

export const MAX_DESIGN_SECTIONS = 8;

const colorSchema = z.string().trim().toLowerCase().regex(/^#[0-9a-f]{6}$/, "Use a colour like #1a2b3c.");
const photoSchema = z.string().trim().max(2000).refine(isSafeImageUrl, "Use an http(s) image URL.");
const titleSchema = z.string().trim().min(1).max(80);
const productIdSchema = z.string().trim().min(1).max(40);

export const designSectionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("products"), title: titleSchema.optional() }).strict(),
  z.object({ type: z.literal("categories"), title: titleSchema.optional() }).strict(),
  z.object({ type: z.literal("featured"), title: titleSchema.optional(), productId: productIdSchema }).strict(),
  z
    .object({
      type: z.literal("story"),
      title: titleSchema,
      text: z.string().trim().min(1).max(600),
      photoUrl: photoSchema.optional(),
    })
    .strict(),
  z.object({ type: z.literal("gallery"), title: titleSchema.optional(), photoUrls: z.array(photoSchema).min(2).max(8) }).strict(),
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
    name: z.string().trim().min(2).max(40),
    palette: z
      .object({ background: colorSchema, ink: colorSchema, accent: colorSchema, highlight: colorSchema })
      .strict(),
    fonts: z.enum(designFonts),
    header: z.enum(designHeaders),
    hero: z.enum(designHeroes),
    cards: z.enum(designCards),
    grid: z.enum(designGrids),
    corners: z.enum(designCorners),
    lines: z.enum(designLines),
    spacing: z.enum(designSpacings),
    texture: z.enum(designTextures),
    photoShape: z.enum(designPhotoShapes),
    sections: z
      .array(designSectionSchema)
      .min(1)
      .max(MAX_DESIGN_SECTIONS)
      .refine((sections) => sections.filter((section) => section.type === "products").length === 1, {
        message: "Use the products section exactly once.",
      }),
  })
  .strict();

export type StoreDesign = z.infer<typeof storeDesignSchema>;
export type DesignPalette = StoreDesign["palette"];
export type DesignSection = z.infer<typeof designSectionSchema>;
