import { z } from "zod";
import { saveDraftSchema, type Draft, type Issue } from "../../designs/types";
import { designChangeSchema, MAX_CHANGED_PARTS } from "../../designs/small-change";
import {
  applyDraft, deleteDraft, getCurrentDesign, getDesignGuide, listDrafts, saveDraft, saveSmallChange, type DesignResult,
} from "../../designs/service";
import { appUrl } from "../urls";
import { toSnakeCase } from "./convert";
import { unwrap } from "./failures";
import { toStoreOutput } from "./store-tools";
import { defineTool, ToolRefusal } from "./tool";

const fields = saveDraftSchema.shape;

function describeIssue({ path, message }: Issue): string {
  return `${path === "coverUrl" ? "cover_url" : path}: ${message}`;
}

function read<Value>(result: DesignResult<Value>): Value {
  if (!result.ok && result.code === "design_rejected") {
    const list = result.issues.map((issue, index) => `${index + 1}. ${describeIssue(issue)}`).join(" ");
    throw new ToolRefusal(`The design was not accepted. Fix all of these, then try again: ${list}`);
  }

  return unwrap(result);
}

function previewUrl(path: string): string {
  return `${appUrl()}${path}`;
}

function toDraftOutput(draft: Draft) {
  return {
    draft_id: draft.id,
    preview_url: previewUrl(`/preview/${draft.token}`),
    warnings: draft.warnings.map(describeIssue),
  };
}

export const getDesignGuideTool = defineTool({
  name: "get_design_guide",
  description:
    "Read this before designing: how to work with the seller, what every design choice draws, the rules, " +
    "this shop's facts, and the guide_code that save_design_draft needs.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run(userId) {
    return unwrap(await getDesignGuide(userId));
  },
});

export const saveDesignDraftTool = defineTool({
  name: "save_design_draft",
  description:
    "Save a design as a draft and get a preview link; the store does not change. Call get_design_guide first and " +
    "follow it. The server checks the design and refuses with everything to fix.",
  schema: z
    .object({
      guide_code: z.string().describe("The guide_code that get_design_guide returned"),
      idea: fields.idea.describe("One sentence: the true thing about this shop that the design comes from"),
      design: fields.design,
      headline: fields.headline.describe("Large text on the first screen; left out: the store's current one"),
      tagline: fields.tagline.describe("Short text under it; left out: the store's current one"),
      cover_url: fields.coverUrl.describe("The main photo; left out: the store's current one; null: none"),
    })
    .strict(),
  async run(userId, { guide_code, cover_url, ...rest }) {
    const body = { ...rest, guideCode: guide_code, ...(cover_url !== undefined && { coverUrl: cover_url }) };
    return toDraftOutput(read(await saveDraft(userId, body)));
  },
});

export const getDesignTool = defineTool({
  name: "get_design",
  description:
    "Read the look the store has now, part by part: colours, letters, first screen, and the parts of the home page " +
    "with their words. Call it before change_design.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run(userId) {
    const { design, headline, tagline, coverUrl, logo } = read(await getCurrentDesign(userId));
    return { design, headline, tagline, cover_url: coverUrl, logo_url: logo?.url ?? null };
  },
});

export const changeDesignTool = defineTool({
  name: "change_design",
  description:
    `Make a small change to the look the store has now, for example one colour, the letters or one part (up to ${MAX_CHANGED_PARTS} ` +
    "parts of the design). Everything you leave out stays. It makes a draft with a preview link; the store does not change " +
    "until apply_design. To change a part of the home page, send the whole sections list of get_design with your change in it. " +
    "Write only what the seller told you is true. For a new look use get_design_guide.",
  schema: z
    .object({
      note: z.string().describe("What changes, in one short sentence in the seller's language: the seller sees it"),
      design: designChangeSchema.optional().describe("Only the fields that change; in palette only the colours that change"),
      headline: fields.headline.describe("Large text on the first screen"),
      tagline: fields.tagline.describe("Short text under it"),
      cover_url: fields.coverUrl.describe("The main photo; null: none"),
    })
    .strict(),
  async run(userId, { cover_url, ...rest }) {
    const body = { ...rest, ...(cover_url !== undefined && { coverUrl: cover_url }) };
    return toDraftOutput(read(await saveSmallChange(userId, body)));
  },
});

export const listDesignDraftsTool = defineTool({
  name: "list_design_drafts",
  description:
    "The saved designs, newest first, with their preview links. in_use marks the look the store has now. " +
    "A name starting with 'Before:' is an earlier look: applying it brings that look back.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run(userId) {
    const drafts = read(await listDrafts(userId));

    return {
      drafts: drafts.map((draft) => ({
        draft_id: draft.id,
        name: draft.beforeName ? `Before: ${draft.beforeName}` : draft.name,
        idea: draft.idea,
        preview_url: previewUrl(draft.previewPath),
        in_use: draft.inUse,
        created_at: draft.createdAt,
      })),
    };
  },
});

export const applyDesignTool = defineTool({
  name: "apply_design",
  description:
    "Put a draft on the store. Only after the seller has seen its preview and said yes. " +
    "The look the store had is kept as a draft, so it can be brought back.",
  schema: z
    .object({
      draft_id: z.string(),
      seller_approved: z.literal(true).describe("true only if the seller saw this draft's preview and agreed"),
    })
    .strict(),
  hints: { idempotentHint: true },
  async run(userId, { draft_id }) {
    const { store, warnings } = read(await applyDraft(userId, draft_id));

    return { store: toStoreOutput(store), warnings: warnings.map((issue) => `${toSnakeCase(issue.path)}: ${issue.message}`) };
  },
});

export const deleteDesignDraftTool = defineTool({
  name: "delete_design_draft",
  description:
    "Delete a saved design for good. The look of the store does not change, but a deleted earlier look cannot be brought back. " +
    "Only after the seller said yes to deleting this one.",
  schema: z
    .object({
      draft_id: z.string().describe("The id in list_design_drafts"),
      seller_approved: z.literal(true).describe("true only if the seller agreed to delete this design"),
    })
    .strict(),
  hints: { destructiveHint: true },
  async run(userId, { draft_id }) {
    read(await deleteDraft(userId, draft_id));
    return { deleted: true, draft_id };
  },
});
