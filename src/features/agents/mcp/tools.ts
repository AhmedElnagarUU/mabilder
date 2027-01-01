import { SubscriptionRequiredError } from "../../billing/require-access";
import { subscriptionSentence } from "./failures";
import {
  applyDesignTool, changeDesignTool, getDesignGuideTool, getDesignTool, listDesignDraftsTool, saveDesignDraftTool,
} from "./design-tools";
import { suggestLooksTool } from "./look-tools";
import { removeLogoTool, setLogoTool } from "./logo-tools";
import { updatePixelsTool, updateSeoTool } from "./marketing-tools";
import { listOrdersTool, salesSummaryTool, updateOrderStatusTool } from "./order-tools";
import {
  addProductsTool, addProductTool, deleteProductTool, listProductsTool, updateProductsTool, updateProductTool,
} from "./product-tools";
import type { McpServer, ToolResult } from "./protocol";
import { createStoreTool, getStoreTool, updateStoreTool } from "./store-tools";
import { refusal, ToolRefusal, type Tool } from "./tool";
import { photoUploadTool, savePhotosTool } from "./upload-tools";

const tools: Tool[] = [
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
  listOrdersTool,
  salesSummaryTool,
  updateOrderStatusTool,
  photoUploadTool,
  savePhotosTool,
  setLogoTool,
  removeLogoTool,
  updateSeoTool,
  updatePixelsTool,
  getDesignTool,
  changeDesignTool,
  getDesignGuideTool,
  saveDesignDraftTool,
  listDesignDraftsTool,
  applyDesignTool,
];

const instructions =
  "You manage a seller's online store on BOCHKE. Call get_store first. Never invent facts such as prices, " +
  "stock, discounts or reviews. Ask the seller before deleting, cancelling or publishing. " +
  "For a small change of the look use get_design and change_design. For a ready look, call suggest_looks and let the seller choose. For a look of their own, call get_design_guide first and follow it.";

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

export function storeServer(userId: string): McpServer {
  return {
    info: { name: "bochke", title: "BOCHKE", version: "1.0.0" },
    instructions,
    tools: tools.map((tool) => tool.definition),
    async callTool(name, args) {
      const tool = tools.find((candidate) => candidate.definition.name === name);
      return tool ? runTool(tool, userId, args) : null;
    },
  };
}
