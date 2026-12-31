import mongoose from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";
import type { UserListQuery, UserProfile } from "./types";

type LeanUser = {
  _id: { toString(): string };
  name?: string;
  email?: string;
  inactive?: boolean;
  locale?: string;
  lastActiveAt?: Date;
  createdAt?: Date;
};

type Filter = Record<string, unknown>;

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

function toObjectId(userId: string): mongoose.Types.ObjectId | null {
  return OBJECT_ID_PATTERN.test(userId) ? new mongoose.Types.ObjectId(userId) : null;
}

function toProfile(user: LeanUser): UserProfile {
  return {
    id: user._id.toString(),
    name: user.name ?? "",
    email: user.email ?? "",
    inactive: user.inactive === true,
    locale: user.locale ?? null,
    lastActiveAt: user.lastActiveAt?.toISOString() ?? null,
    createdAt: user.createdAt?.toISOString() ?? null,
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Without ids: any account.
function buildUserFilter(query: UserListQuery, ids?: string[]): Filter {
  const filter: Filter = ids ? { _id: { $in: ids.flatMap((id) => toObjectId(id) ?? []) } } : {};

  if (query.search) {
    const pattern = { $regex: escapeRegExp(query.search), $options: "i" };
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  if (query.status === "active") {
    filter.inactive = { $ne: true };
  }

  if (query.status === "inactive") {
    filter.inactive = true;
  }

  return filter;
}

// The `user` and `session` collections belong to better-auth, so they are used without mongoose models.
async function userCollection() {
  const mongo = await connectToDatabase();
  return mongo.connection.collection("user");
}

export async function countUsers(filter: Filter): Promise<number> {
  return (await userCollection()).countDocuments(filter);
}

export async function findUsers(
  query: UserListQuery,
  ids: string[] | undefined,
  skip: number,
  limit: number,
): Promise<UserProfile[]> {
  const sortField = query.sort === "joined" ? "createdAt" : "lastActiveAt";
  const users = (await (await userCollection())
    .find(buildUserFilter(query, ids))
    .sort({ [sortField]: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .toArray()) as unknown as LeanUser[];

  return users.map(toProfile);
}

export async function countMatchingUsers(query: UserListQuery, ids?: string[]): Promise<number> {
  return countUsers(buildUserFilter(query, ids));
}

export async function findUser(userId: string): Promise<UserProfile | null> {
  const id = toObjectId(userId);

  if (!id) {
    return null;
  }

  const user = (await (await userCollection()).findOne({ _id: id })) as LeanUser | null;
  return user ? toProfile(user) : null;
}

export async function findUsersByIds(userIds: string[]): Promise<Map<string, UserProfile>> {
  const ids = userIds.flatMap((userId) => toObjectId(userId) ?? []);
  const users = (await (await userCollection())
    .find({ _id: { $in: ids } })
    .toArray()) as unknown as LeanUser[];

  return new Map(users.map((user) => [user._id.toString(), toProfile(user)]));
}

// Accounts that can sign in.
export async function findActiveUserIds(): Promise<string[]> {
  const users = await (await userCollection())
    .find({ inactive: { $ne: true } }, { projection: { _id: 1 } })
    .toArray();

  return users.map((user) => user._id.toString());
}

// Returns true only when the flag actually changed, so repeating an action records nothing twice.
export async function setInactiveFlag(
  userId: string,
  inactive: boolean,
): Promise<boolean> {
  const id = toObjectId(userId);

  if (!id) {
    return false;
  }

  const result = await (await userCollection()).updateOne(
    { _id: id, inactive: inactive ? { $ne: true } : true },
    { $set: { inactive } },
  );

  return result.modifiedCount > 0;
}

export async function deleteUserSessions(userId: string): Promise<void> {
  const id = toObjectId(userId);

  if (!id) {
    return;
  }

  const mongo = await connectToDatabase();

  await mongo.connection
    .collection("session")
    .deleteMany({ userId: { $in: [userId, id] } });
}
