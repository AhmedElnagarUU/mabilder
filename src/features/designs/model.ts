import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { designDocumentSchema, logoDocumentSchema } from "../stores/model";
import { storeStyles } from "../stores/types";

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
    style: { type: String, enum: [...storeStyles, null], default: null },
    accent: { type: String, default: null },
    beforeName: { type: String, default: "" },
    // Only on a saved earlier look, so that the same look is kept once.
    lookKey: { type: String },
    // Only on the draft of the Customize page. A store has one, and it is not listed.
    customizedFrom: { type: String },
    logo: { type: logoDocumentSchema, default: null },
    ending: { type: Schema.Types.Mixed, default: null },
    warnings: { type: [Schema.Types.Mixed], default: [] },
    expiresAt: { type: Date, required: true },
  },
  { collection: "design_drafts", timestamps: { createdAt: true, updatedAt: false } },
);

draftSchema.index({ storeId: 1, createdAt: -1 });
draftSchema.index({ storeId: 1, lookKey: 1 }, { unique: true, partialFilterExpression: { lookKey: { $type: "string" } } });
draftSchema.index({ storeId: 1 }, { unique: true, partialFilterExpression: { customizedFrom: { $type: "string" } } });
draftSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type DraftDocument = InferSchemaType<typeof draftSchema>;

export const DraftModel =
  (models.DesignDraft as Model<DraftDocument> | undefined) ?? model<DraftDocument>("DesignDraft", draftSchema);
