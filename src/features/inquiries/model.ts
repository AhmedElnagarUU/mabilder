import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { spamReasons } from "./types";

// Only the fields the admin counts use. Nothing writes new requests.
const inquirySchema = new Schema(
  {
    siteId: { type: String, required: true },
    ownerId: { type: String, required: true },
    kind: { type: String, required: true, default: "quote" },
    status: { type: String, required: true, default: "new" },
    reviewStatus: { type: String },
    spam: { type: Boolean, required: true, default: false },
    spamReason: { type: String, enum: spamReasons },
    // MongoDB deletes the document at this date.
    expiresAt: { type: Date, required: true },
  },
  { collection: "inquiries", timestamps: { createdAt: true, updatedAt: false } },
);

inquirySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
inquirySchema.index({ ownerId: 1, siteId: 1, createdAt: -1 });

export type InquiryDocument = InferSchemaType<typeof inquirySchema>;

export const InquiryModel =
  (models.Inquiry as Model<InquiryDocument> | undefined) ??
  model<InquiryDocument>("Inquiry", inquirySchema);
