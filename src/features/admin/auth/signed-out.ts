import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { connectToDatabase } from "../../../shared/db/mongoose";

// Signed-out sessions, by their signed expiry: the one part of a token that cannot be written another
// way (the hex signature also passes in upper case). MongoDB deletes a row once the session has expired.
const signedOutSchema = new Schema(
  {
    expiresAtMs: { type: Number, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { collection: "admin_signed_out_sessions", versionKey: false },
);

signedOutSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

type SignedOutDocument = InferSchemaType<typeof signedOutSchema>;

const SignedOutModel =
  (models.AdminSignedOutSession as Model<SignedOutDocument> | undefined) ??
  model<SignedOutDocument>("AdminSignedOutSession", signedOutSchema);

export async function saveSignedOut(expiresAtMs: number): Promise<void> {
  await connectToDatabase();
  await SignedOutModel.updateOne(
    { expiresAtMs },
    { $setOnInsert: { expiresAt: new Date(expiresAtMs) } },
    { upsert: true },
  );
}

export async function isSignedOut(expiresAtMs: number): Promise<boolean> {
  await connectToDatabase();
  return (await SignedOutModel.exists({ expiresAtMs })) !== null;
}
