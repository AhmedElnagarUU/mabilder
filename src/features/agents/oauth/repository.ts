import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "../../../shared/db/mongoose";
import type { AgentConnection } from "../types";
import {
  AgentClientModel,
  AgentCodeModel,
  AgentConnectionModel,
  type ClientDocument,
  type CodeDocument,
  type ConnectionDocument,
} from "./model";

export type Client = Pick<ClientDocument, "clientId" | "name" | "redirectUris">;
export type NewCode = Omit<CodeDocument, "createdAt" | "updatedAt">;
export type CodeMatch = Pick<CodeDocument, "codeHash" | "clientId" | "redirectUri" | "codeChallenge">;
export type TokenFields = Pick<
  ConnectionDocument,
  "accessHash" | "accessExpiresAt" | "refreshHash" | "expiresAt"
>;
export type NewConnection = TokenFields & Pick<ConnectionDocument, "userId" | "clientId" | "clientName">;

type Id = { toString(): string };
type LeanConnection = ConnectionDocument & { _id: Id; createdAt: Date };

function toConnection(document: LeanConnection): AgentConnection {
  return {
    id: document._id.toString(),
    clientName: document.clientName,
    createdAt: document.createdAt.toISOString(),
    lastUsedAt: document.lastUsedAt?.toISOString() ?? null,
  };
}

export async function insertClient(client: Client & { expiresAt: Date }): Promise<void> {
  await connectToDatabase();
  await AgentClientModel.init();
  await AgentClientModel.create(client);
}

export async function findClient(clientId: string): Promise<Client | null> {
  await connectToDatabase();

  return AgentClientModel.findOne({
    clientId,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  }).lean();
}

export async function keepClient(clientId: string): Promise<void> {
  await connectToDatabase();
  await AgentClientModel.updateOne({ clientId }, { $set: { expiresAt: null } });
}

export async function insertCode(code: NewCode): Promise<void> {
  await connectToDatabase();
  await AgentCodeModel.init();
  await AgentCodeModel.create(code);
}

// One operation, so a code works once, and a request that does not match leaves it unused.
export async function takeCode(match: CodeMatch): Promise<(CodeDocument & { createdAt: Date }) | null> {
  await connectToDatabase();
  return AgentCodeModel.findOneAndDelete({ ...match, expiresAt: { $gt: new Date() } }).lean<CodeDocument & { createdAt: Date }>();
}

export async function insertConnection(connection: NewConnection): Promise<void> {
  await connectToDatabase();
  await AgentConnectionModel.init();
  await AgentConnectionModel.create(connection);
}

export async function findConnections(userId: string, connectedAfter: Date): Promise<AgentConnection[]> {
  await connectToDatabase();

  const documents = (await AgentConnectionModel.find({ userId, createdAt: { $gt: connectedAfter }, expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1, _id: -1 })
    .lean()) as unknown as LeanConnection[];

  return documents.map(toConnection);
}

export async function deleteConnection(userId: string, id: string): Promise<boolean> {
  if (!isValidObjectId(id)) {
    return false;
  }

  await connectToDatabase();
  return (await AgentConnectionModel.findOneAndDelete({ _id: id, userId })) !== null;
}

export async function findUserByAccessHash(
  accessHash: string,
): Promise<{ id: string; userId: string; createdAt: Date } | null> {
  await connectToDatabase();
  const now = new Date();
  const found = await AgentConnectionModel.findOne({
    accessHash,
    accessExpiresAt: { $gt: now },
    expiresAt: { $gt: now },
  }).lean<LeanConnection>();

  return found ? { id: found._id.toString(), userId: found.userId, createdAt: found.createdAt } : null;
}

export async function markUsed(id: string, notAfter: Date): Promise<void> {
  await AgentConnectionModel.updateOne(
    { _id: id, $or: [{ lastUsedAt: null }, { lastUsedAt: { $lt: notAfter } }] },
    { $set: { lastUsedAt: new Date() } },
  );
}

export async function findRefreshOwner(refreshHash: string, clientId: string): Promise<{ userId: string; createdAt: Date } | null> {
  await connectToDatabase();
  const found = await AgentConnectionModel.findOne({
    refreshHash,
    clientId,
    expiresAt: { $gt: new Date() },
  }).lean<LeanConnection>();

  return found ? { userId: found.userId, createdAt: found.createdAt } : null;
}

export async function rotateConnection(
  refreshHash: string,
  clientId: string,
  tokens: TokenFields,
): Promise<boolean> {
  await connectToDatabase();
  const rotated = await AgentConnectionModel.findOneAndUpdate(
    { refreshHash, clientId, expiresAt: { $gt: new Date() } },
    { $set: { ...tokens, previousRefreshHash: refreshHash, refreshedAt: new Date() } },
  );

  return rotated !== null;
}

export async function deleteReusedConnection(previousHash: string, rotatedBefore: Date): Promise<void> {
  await connectToDatabase();
  await AgentConnectionModel.deleteOne({
    previousRefreshHash: previousHash,
    refreshedAt: { $lt: rotatedBefore },
  });
}
