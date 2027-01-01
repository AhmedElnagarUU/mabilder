import mongoose from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";

export const ACCOUNT_INACTIVE_CODE = "account_inactive";

type AccessState = { inactive: boolean; passwordResetAt: Date | null };

async function findAccessState(userId: string): Promise<AccessState> {
  if (!mongoose.isValidObjectId(userId)) {
    return { inactive: false, passwordResetAt: null };
  }

  const mongo = await connectToDatabase();
  const user = await mongo.connection
    .collection("user")
    .findOne({ _id: new mongoose.Types.ObjectId(userId) }, { projection: { inactive: 1, passwordResetAt: 1 } });

  return { inactive: user?.inactive === true, passwordResetAt: user?.passwordResetAt ?? null };
}

export async function isUserInactive(userId: string): Promise<boolean> {
  return (await findAccessState(userId)).inactive;
}

// Access that was given before the last password reset (an AI agent's) ends with it.
export async function isAccessEnded(userId: string, givenAt: Date): Promise<boolean> {
  const { inactive, passwordResetAt } = await findAccessState(userId);
  return inactive || (passwordResetAt !== null && givenAt <= passwordResetAt);
}

export async function findPasswordResetAt(userId: string): Promise<Date | null> {
  return (await findAccessState(userId)).passwordResetAt;
}

export async function savePasswordReset(userId: string): Promise<void> {
  const mongo = await connectToDatabase();
  await mongo.connection
    .collection("user")
    .updateOne({ _id: new mongoose.Types.ObjectId(userId) }, { $set: { passwordResetAt: new Date() } });
}

// The `user` collection belongs to better-auth, so it is read without a mongoose model.
export async function isEmailInactive(email: string): Promise<boolean> {
  const mongo = await connectToDatabase();
  const user = await mongo.connection
    .collection("user")
    .findOne({ email: email.trim().toLowerCase() }, { projection: { inactive: 1 } });

  return user?.inactive === true;
}
