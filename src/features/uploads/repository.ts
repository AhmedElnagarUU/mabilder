import { connectToDatabase } from "../../shared/db/mongoose";
import { UploadUseModel } from "./model";
import type { UploadSlotId } from "./types";

export async function insertUploadUse(ownerId: string, slotId: UploadSlotId): Promise<void> {
  await connectToDatabase();
  await UploadUseModel.create({ ownerId, slotId });
}

export async function countUploadUses(
  ownerId: string,
  slotId: UploadSlotId,
  since: Date,
): Promise<number> {
  await connectToDatabase();
  return UploadUseModel.countDocuments({ ownerId, slotId, createdAt: { $gte: since } });
}
