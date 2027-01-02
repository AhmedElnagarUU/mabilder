import type { MissingPart } from "../../landing-pages/types";
import type { StoreIssue } from "../../stores/service";
import { appUrl } from "../urls";
import { describeIssues, ToolRefusal } from "./tool";

const failureSentence = {
  store_not_found: "There is no store yet. Create one with create_store first.",
  store_exists: "This account already has a store. Use get_store and update_store.",
  slug_taken: "This address is taken. Try another slug.",
  slug_reserved: "This address is reserved. Try another slug.",
  no_products: "The store has no visible product. Add one with add_product, then publish.",
  store_closed: "BOCHKE closed this store, so it cannot be published. get_store shows the reason (closed_reason).",
  product_not_found: "Product not found. Call list_products to get the right id.",
  wrong_product_name:
    "The name is not the name of this product, so nothing was deleted. Call list_products and ask the seller again.",
  order_not_found: "Order not found. Call list_orders to get the right id.",
  invalid_status:
    "The order cannot move to this status. Check its current status with list_orders: " +
    "new > confirmed > shipped > delivered; cancel is possible until delivery.",
  draft_not_found: "Design draft not found. Call list_design_drafts to get the right id.",
  guide_required: "Call get_design_guide first, follow it, and send the guide_code it returns.",
  bad_link: "This is not a web address of a photo. It must start with http:// or https://.",
  not_reachable: "The photo could not be opened. Check the address: it must be public, with no sign-in.",
  not_a_photo:
    "This address is not a JPG, PNG or WebP photo. It may be a web page that shows the photo: use the address of the picture itself.",
  photo_too_large: "The photo is larger than 8 MB. Use a smaller one.",
  too_many_changes:
    "This changes more than 3 parts of the design. For a new look call get_design_guide, then save_design_draft.",
  uploads_unavailable: "Photo uploads are not available. Ask the seller for a public photo address.",
  upload_limit: "Too many photos were uploaded today. Try again tomorrow.",
  page_not_found: "Landing page not found. Call list_landing_pages to get the right id.",
  page_limit:
    "The seller already has 5 landing pages, and drafts count. Ask which one to change, or to delete with delete_landing_page.",
  page_changed:
    "The page changed after you read it, so nothing was saved. Call get_landing_page again, check what is new, and send " +
    "your change with the new version.",
  page_linked:
    "This page is linked to the store, so its product, currency, WhatsApp and delivery fee come from there. Use " +
    "update_product or update_store, or unlink the page with link_landing_page.",
  wrong_page_name:
    "The name is not the name of this page, so nothing was deleted. Call list_landing_pages and ask the seller again.",
  category_not_found: "Category not found, or the list does not hold every category once. Call list_categories to get the right ids.",
  category_exists: "The store already has a category with this name. Call list_categories and change that one.",
  category_limit: "The store has as many categories as it can have. Ask the seller which one to delete or rename.",
  wrong_category_name: "The name is not the name of this category, so nothing was deleted. Call list_categories and ask the seller again.",
  store_page_not_found: "Page not found. Call list_store_pages to get the right path.",
  store_page_limit: "The store has as many pages of its own as it can have. Ask the seller which one to delete with delete_store_page.",
  ready_page: "Every store has this page, so nothing was deleted. Hide it with update_store_page and shown: false.",
  wrong_page_title: "The title is not the title of this page, so nothing was deleted. Call list_store_pages and ask the seller again.",
  nothing_to_undo: "There is no earlier version of this page.",
} as const;

const missingSentence: Record<MissingPart, string> = {
  headline: "a headline (the hero part)",
  product_name: "the product's name",
  price: "a price",
  photo: "at least one photo of the product",
  whatsapp: "a WhatsApp number",
  product_gone: "another product, because the linked one was deleted or hidden (link_landing_page)",
};

export function describeMissing(missing: MissingPart[]): string {
  return missing.map((part) => missingSentence[part]).join("; ");
}

export function subscriptionSentence(): string {
  return `The free trial has ended. Ask the seller to subscribe at ${appUrl()}/en/billing, then try again.`;
}

type Result<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: keyof typeof failureSentence }
  | { ok: false; code: "not_ready"; missing: MissingPart[] }
  | { ok: false; code: "invalid_request"; errors: StoreIssue[] };

export function sentenceOf(code: keyof typeof failureSentence): string {
  return failureSentence[code];
}

export function refuse(code: keyof typeof failureSentence): never {
  throw new ToolRefusal(failureSentence[code]);
}

export function unwrap<Value>(result: Result<Value>): Value {
  if (result.ok) {
    return result.value;
  }

  if (result.code === "invalid_request") {
    throw new ToolRefusal(describeIssues(result.errors));
  }

  if (result.code === "not_ready") {
    throw new ToolRefusal(`The page cannot be online without this: ${describeMissing(result.missing)}. Ask the seller for it.`);
  }

  return refuse(result.code);
}
