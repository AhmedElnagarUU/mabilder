import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { uploadSlotIds } from "./types";

const DAY_SECONDS = 24 * 60 * 60;

// One row per upload URL we signed. MongoDB deletes it after the 24 hours the daily limit looks at.
const uploadUseSchema = new Schema(
  {
    ownerId: { type: String, required: true },
    slotId: { type: String, enum: uploadSlotIds, required: true },
    createdAt: { type: Date, default: Date.now, required: true },
  },
  { collection: "upload_uses", versionKey: false },
);

uploadUseSchema.index({ createdAt: 1 }, { expireAfterSeconds: DAY_SECONDS });
uploadUseSchema.index({ ownerId: 1, slotId: 1, createdAt: -1 });

export type UploadUseDocument = InferSchemaType<typeof uploadUseSchema>;

export const UploadUseModel =
  (models.UploadUse as Model<UploadUseDocument> | undefined) ??
  model<UploadUseDocument>("UploadUse", uploadUseSchema);
