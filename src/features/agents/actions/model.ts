import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { actionOutcomes } from "./types";

const KEPT_SECONDS = 90 * 24 * 60 * 60;

const agentActionSchema = new Schema(
  {
    userId: { type: String, required: true },
    tool: { type: String, required: true },
    subject: { type: String, default: "" },
    outcome: { type: String, enum: actionOutcomes, required: true },
    reason: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now, required: true },
  },
  { collection: "agent_actions", versionKey: false },
);

agentActionSchema.index({ userId: 1, createdAt: -1 });
agentActionSchema.index({ createdAt: 1 }, { expireAfterSeconds: KEPT_SECONDS });

export type AgentActionDocument = InferSchemaType<typeof agentActionSchema>;

export const AgentActionModel =
  (models.AgentAction as Model<AgentActionDocument> | undefined) ??
  model<AgentActionDocument>("AgentAction", agentActionSchema);
