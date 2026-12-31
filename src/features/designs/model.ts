import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { designDocumentSchema } from "../stores/model";

const draftSchema = new Schema(
  {
    storeId: { type: String, required: true },
    token: { type: String, required: true, unique: true },
    idea: { type: String, default: "" },
    // null keeps the look of the ready style.
    design: { type: designDocumentSchema, default: null },
    headline: { type: String, default: "" },
    tagline: { type: String, default: "" },
    coverUrl: { type: String, default: null },
    warnings: { type: [Schema.Types.Mixed], default: [] },
    expiresAt: { type: Date, required: true },
  },
  { collection: "design_drafts", timestamps: { createdAt: true, updatedAt: false } },
);

draftSchema.index({ storeId: 1, createdAt: -1 });
draftSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type DraftDocument = InferSchemaType<typeof draftSchema>;

export const DraftModel =
  (models.DesignDraft as Model<DraftDocument> | undefined) ?? model<DraftDocument>("DesignDraft", draftSchema);
