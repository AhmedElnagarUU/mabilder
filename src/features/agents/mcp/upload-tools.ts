import { z } from "zod";
import { UPLOAD_URL_EXPIRES_SECONDS } from "../../uploads/s3";
import { requestUpload, savePhotoFromLink } from "../../uploads/service";
import { MAX_UPLOAD_BYTES, uploadContentTypes } from "../../uploads/types";
import { refuse, sentenceOf } from "./failures";
import { MAX_PRODUCT_PHOTOS } from "../../products/types";
import { defineTool } from "./tool";

const LARGE_PHOTO_BYTES = 1_000_000;

async function copyPhoto(userId: string, link: string) {
  const result = await savePhotoFromLink(userId, link);

  if (!result.ok) {
    return { link, saved: false, reason: sentenceOf(result.code) };
  }

  const { publicUrl, width, height, size } = result.value;
  const note = size > LARGE_PHOTO_BYTES ? "This file is large, so the page opens slowly. A photo about 1600 pixels wide is better." : undefined;

  return { link, saved: true, public_url: publicUrl, width, height, size_bytes: size, note };
}

export const savePhotosTool = defineTool({
  name: "save_photos_from_links",
  description:
    "Copy photos from public web addresses into the seller's own photo storage. Use this when you have links and " +
    "cannot send files. Then use each public_url in add_product, update_product, update_store or a landing page. " +
    "Only photos the seller owns or may use.",
  schema: z
    .object({ links: z.array(z.string().trim().max(2000)).min(1).max(MAX_PRODUCT_PHOTOS).describe("Addresses of the pictures themselves, not of web pages") })
    .strict(),
  async run(userId, { links }) {
    return { photos: await Promise.all(links.map((link) => copyPhoto(userId, link))) };
  },
});

export const photoUploadTool = defineTool({
  name: "get_photo_upload_link",
  description:
    "Get an address to upload a product or cover photo. Send the file with HTTP PUT to upload_url, with the same " +
    "Content-Type and exact size, then use public_url in add_product, update_product, update_store or a landing page. " +
    "Photos are stored as sent, so keep them small (about 1600 pixels wide).",
  schema: z
    .object({
      content_type: z.enum(uploadContentTypes),
      size_bytes: z.number().int().min(1).max(MAX_UPLOAD_BYTES),
    })
    .strict(),
  async run(userId, { content_type, size_bytes }) {
    const request = { slotId: "products", contentType: content_type, size: size_bytes } as const;
    const result = await requestUpload(userId, request);

    if (!result.ok) {
      return refuse(result.code);
    }

    return {
      method: "PUT",
      upload_url: result.uploadUrl,
      headers: { "Content-Type": content_type },
      public_url: result.publicUrl,
      expires_in_seconds: UPLOAD_URL_EXPIRES_SECONDS,
    };
  },
});
