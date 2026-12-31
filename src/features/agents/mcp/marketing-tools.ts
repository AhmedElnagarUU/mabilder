import { z } from "zod";
import { hasActiveProducts } from "../../products/service";
import { updateStore } from "../../stores/service";
import { renameKeys, toCamelCase } from "./convert";
import { unwrap } from "./failures";
import { toStoreOutput } from "./store-tools";
import { defineTool } from "./tool";

async function saveStore(userId: string, body: object) {
  return toStoreOutput(unwrap(await updateStore(userId, body, hasActiveProducts)));
}

export const updateSeoTool = defineTool({
  name: "update_seo",
  description:
    "Change how the store shows in search engines and shared links; send only what changes, null clears a field. " +
    "Write the text only from true facts about this store, in the store's language (see get_store). " +
    "An empty field means the store writes it from its own name and products.",
  schema: z
    .object({
      title: z.string().nullable().describe("Search title, up to 60 characters"),
      description: z.string().nullable().describe("Text under the title, up to 170 characters"),
      share_image_url: z.string().nullable().describe("Public http(s) image shown when the store link is shared"),
      google_verification: z.string().nullable().describe("Code from Google Search Console, without the meta tag"),
    })
    .partial()
    .strict(),
  hints: { idempotentHint: true },
  async run(userId, { title, description, ...fields }) {
    const seo = {
      ...renameKeys(fields, toCamelCase),
      ...(title !== undefined && { title: title ?? "" }),
      ...(description !== undefined && { description: description ?? "" }),
    };
    const store = await saveStore(userId, { seo });

    return { seo: store.seo };
  },
});

export const updatePixelsTool = defineTool({
  name: "update_pixels",
  description:
    "Set the advertising and analytics ids of the store; send only what changes, null removes one. " +
    "Use only ids the seller gives you: never guess one.",
  schema: z
    .object({
      meta: z.string().nullable().describe("Meta (Facebook) pixel id, 15 or 16 digits"),
      tiktok: z.string().nullable().describe("TikTok pixel id, 20 capital letters and digits"),
      snapchat: z.string().nullable().describe("Snapchat pixel id, like 12ab34cd-12ab-34cd-56ef-1234567890ab"),
      ga4: z.string().nullable().describe("Google Analytics 4 measurement id, like G-ABC1234567"),
      clarity: z.string().nullable().describe("Microsoft Clarity project id, 8 to 12 small letters and digits"),
    })
    .partial()
    .strict(),
  hints: { idempotentHint: true },
  async run(userId, pixels) {
    const store = await saveStore(userId, { pixels });

    return { pixels: store.pixels };
  },
});
