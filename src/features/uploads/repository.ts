import { connectToDatabase } from "../../shared/db/mongoose";
import { UploadUseModel } from "./model";
import type { UploadSlotId } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

// Saved before it is counted, so uploads that start at the same moment cannot pass the limit together.
export async function takeUpload(ownerId: string, slotId: UploadSlotId, limit: number): Promise<boolean> {
  await connectToDatabase();
  const use = await UploadUseModel.create({ ownerId, slotId });
  const createdAt = { $gte: new Date(Date.now() - DAY_MS) };

  if ((await UploadUseModel.countDocuments({ ownerId, slotId, createdAt })) <= limit) {
    return true;
  }

  await UploadUseModel.deleteOne({ _id: use._id });
  return false;
}
