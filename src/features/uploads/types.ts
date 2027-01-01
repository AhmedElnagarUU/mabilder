import { z } from "zod";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
// What the owner may pick: large phone photos are made smaller before they are sent.
export const MAX_PICKED_BYTES = 25 * 1024 * 1024;

export const uploadContentTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export const uploadSlotIds = ["payments", "products"] as const;

// Per account in 24 hours. Every upload costs storage.
export const DAILY_UPLOAD_LIMITS: Record<(typeof uploadSlotIds)[number], number> = { payments: 20, products: 500 };

export type UploadContentType = (typeof uploadContentTypes)[number];
export type UploadSlotId = (typeof uploadSlotIds)[number];

// Payment screenshots belong to the user and product photos to the store; both are found on the server.
export const uploadRequestSchema = z.object({
  slotId: z.enum(uploadSlotIds),
  contentType: z.enum(uploadContentTypes),
  size: z.number().int().min(1).max(MAX_UPLOAD_BYTES),
});

export type UploadRequest = z.infer<typeof uploadRequestSchema>;

export type UploadGrant = {
  uploadUrl: string;
  publicUrl: string;
};
