import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// The TTL indexes only clean up: every read checks the expiry itself.
const clientSchema = new Schema(
  {
    clientId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    redirectUris: { type: [String], required: true },
    // null once a user has approved the client.
    expiresAt: { type: Date, default: null, expires: 0 },
  },
  { collection: "agent_clients", timestamps: true },
);

const codeSchema = new Schema(
  {
    codeHash: { type: String, required: true, unique: true },
    clientId: { type: String, required: true },
    clientName: { type: String, required: true },
    userId: { type: String, required: true },
    redirectUri: { type: String, required: true },
    codeChallenge: { type: String, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { collection: "agent_codes", timestamps: true },
);

const connectionSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    clientId: { type: String, required: true },
    clientName: { type: String, required: true },
    accessHash: { type: String, required: true, unique: true },
    accessExpiresAt: { type: Date, required: true },
    refreshHash: { type: String, required: true, unique: true },
    previousRefreshHash: { type: String, default: null, index: true },
    refreshedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true, expires: 0 },
    lastUsedAt: { type: Date, default: null },
  },
  { collection: "agent_connections", timestamps: true },
);

export type ClientDocument = InferSchemaType<typeof clientSchema>;
export type CodeDocument = InferSchemaType<typeof codeSchema>;
export type ConnectionDocument = InferSchemaType<typeof connectionSchema>;

export const AgentClientModel =
  (models.AgentClient as Model<ClientDocument> | undefined) ??
  model<ClientDocument>("AgentClient", clientSchema);

export const AgentCodeModel =
  (models.AgentCode as Model<CodeDocument> | undefined) ?? model<CodeDocument>("AgentCode", codeSchema);

export const AgentConnectionModel =
  (models.AgentConnection as Model<ConnectionDocument> | undefined) ??
  model<ConnectionDocument>("AgentConnection", connectionSchema);
