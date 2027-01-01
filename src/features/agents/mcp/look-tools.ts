// The same three looks the seller is shown on My store.
import { z } from "zod";
import { getShowcase } from "../../products/service";
import { bestStyles, isSmallCover, type BestReason, type PhotoFacts } from "../../stores/best-styles";
import { getOwnerStore } from "../../stores/service";
import { fetchPhoto } from "../../uploads/fetch-photo";
import { refuse } from "./failures";
import { defineTool } from "./tool";

const reasons: Record<BestReason, string> = {
  photo: "The main photo is large enough to lead the first screen.",
  plainPhoto: "The main photo has a plain background, so it can melt into the page.",
  smallPhoto: "The main photo is small; this look does not spread it over the whole screen.",
  samplePhoto: "The store has no main photo; this look starts with the sample photo of its niche.",
  product: "One product on a plain background can stand alone on the first screen.",
  products: "The products themselves fill the first screen, so no main photo is needed.",
};

async function measure(url: string | null, plain: boolean | undefined): Promise<PhotoFacts | null> {
  const photo = url ? await fetchPhoto(url) : null;
  return photo && typeof photo !== "string" ? { width: photo.facts.width, height: photo.facts.height, plain: plain ?? null } : null;
}

export const suggestLooksTool = defineTool({
  name: "suggest_looks",
  description:
    "The 3 ready styles that fit this store best, from its category, photos and number of products, each with the reason. " +
    "The server reads the size of the photos but not what is on them: call it once to get the photo addresses, and if you can " +
    "look at them, call it again saying whether their backgrounds are plain. Never guess that. It changes nothing: show the " +
    "seller the 3, and set the one they choose with update_store (style), which replaces a custom design if one is in use.",
  schema: z
    .object({
      main_photo_plain: z.boolean().optional().describe("You saw the main photo and its background is one calm colour"),
      product_photo_plain: z.boolean().optional().describe("You saw the product photo and its background is one calm colour"),
    })
    .strict(),
  hints: { readOnlyHint: true, openWorldHint: true },
  async run(userId, args) {
    const store = (await getOwnerStore(userId)) ?? refuse("store_not_found");
    const showcase = await getShowcase(store.id);
    const [main, productPhoto] = await Promise.all([
      measure(store.coverUrl, args.main_photo_plain),
      measure(showcase.photo, args.product_photo_plain),
    ]);
    const cover = main ?? (store.coverUrl ? ("unknown" as const) : null);
    const best = bestStyles(store.category, { cover, productPhoto, productCount: showcase.count });

    return {
      suggestions: best.map(({ style, reason }) => ({ style, reason: reasons[reason] })),
      ...(best.length === 0 && { note: "The store has no product and no main photo yet: use suited_styles of get_store." }),
      ...(isSmallCover(cover) && { warning: "The main photo is small and will look soft. Ask the seller for one at least 1000 pixels on its long side." }),
      main_photo_url: store.coverUrl,
      product_photo_url: showcase.photo,
      current_style: store.style,
      custom_design_in_use: store.design !== null,
    };
  },
});
