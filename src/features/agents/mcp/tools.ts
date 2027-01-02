import { SubscriptionRequiredError } from "../../billing/require-access";
import { hasTooManyActions, recordAction } from "../actions/service";
import { subscriptionSentence } from "./failures";
import { addCategoryTool, deleteCategoryTool, listCategoriesTool, orderCategoriesTool, updateCategoryTool } from "./category-tools";
import {
  applyDesignTool, changeDesignTool, deleteDesignDraftTool, getDesignGuideTool, getDesignTool, listDesignDraftsTool, saveDesignDraftTool,
} from "./design-tools";
import {
  createLandingPageTool, deleteLandingPageTool, getLandingPageTool, linkLandingPageTool, listLandingPagesTool,
  listPageTemplatesTool, publishLandingPageTool, undoLandingPageTool, updateLandingPageTool,
} from "./landing-page-tools";
import { suggestLooksTool } from "./look-tools";
import { removeLogoTool, setLogoTool } from "./logo-tools";
import { updatePixelsTool, updateSeoTool } from "./marketing-tools";
import { listOrdersTool, salesSummaryTool, updateOrderStatusTool } from "./order-tools";
import {
  addProductsTool, addProductTool, deleteProductTool, listProductsTool, updateProductsTool, updateProductTool,
} from "./product-tools";
import { updatePageEndTool } from "./page-end-tools";
import type { McpServer, ToolResult } from "./protocol";
import { createStoreTool, getStoreTool, updateStoreTool } from "./store-tools";
import { addStorePageTool, deleteStorePageTool, listStorePagesTool, updateStorePageTool } from "./store-page-tools";
import { refusal, ToolRefusal, type Tool } from "./tool";
import { photoUploadTool, savePhotosTool } from "./upload-tools";

export const tools: Tool[] = [
  getStoreTool,
  createStoreTool,
  updateStoreTool,
  suggestLooksTool,
  listProductsTool,
  addProductTool,
  addProductsTool,
  updateProductTool,
  updateProductsTool,
  deleteProductTool,
  listCategoriesTool,
  addCategoryTool,
  updateCategoryTool,
  orderCategoriesTool,
  deleteCategoryTool,
  listStorePagesTool,
  addStorePageTool,
  updateStorePageTool,
  deleteStorePageTool,
  listOrdersTool,
  salesSummaryTool,
  updateOrderStatusTool,
  photoUploadTool,
  savePhotosTool,
  setLogoTool,
  removeLogoTool,
  updatePageEndTool,
  updateSeoTool,
  updatePixelsTool,
  getDesignTool,
  changeDesignTool,
  getDesignGuideTool,
  saveDesignDraftTool,
  listDesignDraftsTool,
  applyDesignTool,
  deleteDesignDraftTool,
  listPageTemplatesTool,
  listLandingPagesTool,
  getLandingPageTool,
  createLandingPageTool,
  updateLandingPageTool,
  linkLandingPageTool,
  publishLandingPageTool,
  undoLandingPageTool,
  deleteLandingPageTool,
];

const instructions =
  "You manage a seller's online store on BOCHKE. Call get_store first. Never invent facts such as prices, " +
  "stock, discounts or reviews. Ask the seller before deleting, cancelling or publishing. " +
  "Products are grouped with list_categories, and pages such as About us are changed with list_store_pages; category in update_store is what the whole store sells. " +
  "For a small change of the look use get_design and change_design. For a ready look, call suggest_looks and let the seller choose. For a look of their own, call get_design_guide first and follow it. " +
  "For a landing page that sells one product, with or without a store, start with list_page_templates and let the seller choose.";

function toRefusal(error: unknown): ToolResult {
  if (error instanceof ToolRefusal) {
    return refusal(error.message);
  }

  if (error instanceof SubscriptionRequiredError) {
    return refusal(subscriptionSentence());
  }

  console.error(error);
  return refusal("Something went wrong. Try again in a moment.");
}

async function runTool(tool: Tool, userId: string, args: unknown): Promise<ToolResult> {
  try {
    return await tool.run(userId, args);
  } catch (error) {
    return toRefusal(error);
  }
}

// A change is counted, and the seller can see it in the dashboard. Reading is neither.
async function runChange(tool: Tool, userId: string, args: unknown): Promise<ToolResult> {
  if (await hasTooManyActions(userId)) {
    return refusal("Too many changes in one minute. Stop, check what you already did, and continue after a minute.");
  }

  const result = await runTool(tool, userId, args);
  await recordAction(userId, tool.definition.name, args, result);
  return result;
}

export function storeServer(userId: string): McpServer {
  return {
    info: { name: "bochke", title: "BOCHKE", version: "1.0.0" },
    instructions,
    tools: tools.map((tool) => tool.definition),
    async callTool(name, args) {
      const tool = tools.find((candidate) => candidate.definition.name === name);

      if (!tool) {
        return null;
      }

      return tool.definition.annotations.readOnlyHint ? runTool(tool, userId, args) : runChange(tool, userId, args);
    },
  };
}
