import mongoose from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";

export const ACCOUNT_INACTIVE_CODE = "account_inactive";

// The `user` collection belongs to better-auth, so it is read without a mongoose model.
export async function isUserInactive(userId: string): Promise<boolean> {
  if (!mongoose.isValidObjectId(userId)) {
    return false;
  }

  const mongo = await connectToDatabase();
  const user = await mongo.connection
    .collection("user")
    .findOne({ _id: new mongoose.Types.ObjectId(userId) }, { projection: { inactive: 1 } });

  return user?.inactive === true;
}
