// The logo of a store, and the facts about it that decide how it can be shown.
import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";

export const logoSizes = ["small", "medium", "large"] as const;

const sideSchema = z.number().int().min(1).max(20_000);

export const storeLogoSchema = z
  .object({
    url: z.string().trim().max(2000).refine(isSafeImageUrl, "Use an http(s) image URL."),
    width: sideSchema,
    height: sideSchema,
    size: z.enum(logoSizes),
    // Its average colour, or null when the picture has a background of its own or could not be read.
    color: z.string().regex(/^#[0-9a-f]{6}$/).nullable(),
    // A plain background behind it, for a logo that is hard to see on the page.
    plate: z.boolean(),
  })
  .strict();

export type StoreLogo = z.infer<typeof storeLogoSchema>;

// A saved logo that is no longer understood reads as no logo: the store shows its name.
export function toLogo(saved: unknown): StoreLogo | null {
  return storeLogoSchema.safeParse(saved).data ?? null;
}
