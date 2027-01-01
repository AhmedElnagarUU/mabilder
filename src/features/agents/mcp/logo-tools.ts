import { z } from "zod";
import { logoSizes } from "../../stores/logo";
import { getOwnerStore, setStoreLogo } from "../../stores/service";
import { savePhotoFromLink } from "../../uploads/service";
import { refuse, unwrap } from "./failures";
import { toStoreOutput } from "./store-tools";
import { defineTool } from "./tool";

export const setLogoTool = defineTool({
  name: "set_logo",
  description:
    "Put a logo at the top of the store, in place of the store name, or change it. It shows at once, so ask the seller first. " +
    "A PNG or WebP with a see-through background looks best. Use the seller's own logo only.",
  schema: z
    .object({
      link: z.string().trim().max(2000).describe("Public address of the logo picture; a public_url from an upload works too"),
      size: z.enum(logoSizes).default("medium"),
      plate: z.boolean().default(false).describe("true puts a plain background behind a logo that is hard to see on the page"),
    })
    .strict(),
  hints: { idempotentHint: true },
  async run(userId, { link, size, plate }) {
    if (!(await getOwnerStore(userId))) {
      return refuse("store_not_found");
    }

    const saved = await savePhotoFromLink(userId, link);

    if (!saved.ok) {
      return refuse(saved.code);
    }

    const { publicUrl, width, height } = saved.value;
    const logo = { url: publicUrl, width, height, size, plate, color: null };

    return { store: toStoreOutput(unwrap(await setStoreLogo(userId, logo))) };
  },
});

export const removeLogoTool = defineTool({
  name: "remove_logo",
  description: "Take the logo off the store: the store name shows again. Ask the seller first.",
  schema: z.object({}).strict(),
  hints: { idempotentHint: true, destructiveHint: true },
  async run(userId) {
    return { store: toStoreOutput(unwrap(await setStoreLogo(userId, null))) };
  },
});
