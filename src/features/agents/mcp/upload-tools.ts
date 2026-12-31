import { z } from "zod";
import { UPLOAD_URL_EXPIRES_SECONDS } from "../../uploads/s3";
import { requestUpload } from "../../uploads/service";
import { MAX_UPLOAD_BYTES, uploadContentTypes } from "../../uploads/types";
import { refuse } from "./failures";
import { defineTool } from "./tool";

export const photoUploadTool = defineTool({
  name: "get_photo_upload_link",
  description:
    "Get an address to upload a product or cover photo. Send the file with HTTP PUT to upload_url, with the same " +
    "Content-Type and exact size, then use public_url in add_product, update_product or update_store. " +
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
