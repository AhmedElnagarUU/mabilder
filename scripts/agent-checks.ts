import assert from "node:assert/strict";
import type { Json, ToolReply } from "../tests/api/agent-client";

export const CHECK_STORE = "BOCHKE check";
export const CHECK_PRODUCT = "Check product";
export const CHECK_CATEGORY = "Check category";
export const CHECK_PAGE = "Check page";

export type Checker = {
  // Sends the call and returns the whole answer, refused or not.
  ask(tool: string, args?: Json): Promise<ToolReply>;
  // A picture on the site itself. On a computer at home the server refuses it: it never opens local addresses.
  picture: string;
  isLocal: boolean;
  // Ids that one check finds and a later one needs.
  ids: Record<string, string>;
};

async function works(check: Checker, tool: string, args: Json = {}): Promise<Json> {
  const reply = await check.ask(tool, args);
  assert.ok(!reply.isError, reply.content[0]?.text);
  return reply.structuredContent as Json;
}

async function refuses(check: Checker, tool: string, args: Json, reason: RegExp): Promise<void> {
  const reply = await check.ask(tool, args);
  assert.ok(reply.isError, "a wrong request was accepted");
  assert.match(reply.content[0].text, reason);
}

const product = (check: Checker, name: string) => ({ name, price: 100, stock: 3, photos: [check.picture] });

async function pageVersion(check: Checker): Promise<number> {
  return (await works(check, "get_landing_page", { page_id: check.ids.page })).page.version as number;
}

// One check for each tool, in the order they run. Nothing here puts a store or a page online.
export const agentChecks: Record<string, (check: Checker) => Promise<void>> = {
  async create_store(check) {
    const { has_store } = await works(check, "get_store");
    const store = { name: CHECK_STORE, category: "other", locale: "en", currency: "EGP", whatsapp: "+201001234567", style: "studio" };
    await (has_store ? refuses(check, "create_store", store, /already has a store/) : works(check, "create_store", store));
  },
  async get_store(check) {
    assert.equal((await works(check, "get_store")).store.name, CHECK_STORE);
  },
  async update_store(check) {
    const { store } = await works(check, "update_store", { tagline: "Only a check", delivery_fee: 50, shipping: { delivery_days: "2-4" } });
    assert.deepEqual([store.tagline, store.delivery_fee, store.published], ["Only a check", 50, false]);
  },
  async add_product(check) {
    check.ids.product = (await works(check, "add_product", product(check, CHECK_PRODUCT))).product.id;
  },
  async add_products(check) {
    const { added, failed } = await works(check, "add_products", { products: [product(check, `${CHECK_PRODUCT} 2`)] });
    assert.deepEqual([added.length, failed.length], [1, 0]);
  },
  async list_products(check) {
    const { products } = await works(check, "list_products");
    assert.ok(products.some(({ id }: Json) => id === check.ids.product));
  },
  async update_product(check) {
    const changed = await works(check, "update_product", { product_id: check.ids.product, price: 90.5 });
    assert.equal(changed.product.price, 90.5);
  },
  async update_products(check) {
    const { changed } = await works(check, "update_products", { products: [{ product_id: check.ids.product, stock: 7 }] });
    assert.equal(changed[0].stock, 7);
  },
  async add_category(check) {
    const { category } = await works(check, "add_category", { name: CHECK_CATEGORY, product_ids: [check.ids.product] });
    check.ids.category = category.id;
  },
  async update_category(check) {
    const { category } = await works(check, "update_category", { category_id: check.ids.category, description: "Only a check" });
    assert.equal(category.description, "Only a check");
  },
  async list_categories(check) {
    const { categories } = await works(check, "list_categories");
    check.ids.categories = categories.map(({ id }: Json) => id).join(",");
    assert.equal(categories.find(({ id }: Json) => id === check.ids.category).product_count, 1);
  },
  async order_categories(check) {
    const ids = check.ids.categories.split(",");
    assert.deepEqual((await works(check, "order_categories", { category_ids: ids })).categories.map(({ id }: Json) => id), ids);
  },
  async delete_category(check) {
    await refuses(check, "delete_category", { category_id: check.ids.category, category_name: "Another" }, /nothing was deleted/);
    await works(check, "delete_category", { category_id: check.ids.category, category_name: CHECK_CATEGORY });
  },
  async add_store_page(check) {
    const { page } = await works(check, "add_store_page", { title: CHECK_PAGE, text: "Only a check" });
    assert.equal(page.shown, false);
    check.ids.storePage = page.path;
  },
  async list_store_pages(check) {
    const { pages } = await works(check, "list_store_pages");
    assert.ok(pages.some(({ path }: Json) => path === check.ids.storePage));
  },
  async update_store_page(check) {
    await refuses(check, "update_store_page", { path: check.ids.storePage, shown: true }, /seller_approved/);
    assert.equal((await works(check, "update_store_page", { path: check.ids.storePage, in_menu: false })).page.in_menu, false);
  },
  async delete_store_page(check) {
    await refuses(check, "delete_store_page", { path: check.ids.storePage, page_title: "Another" }, /nothing was deleted/);
    await works(check, "delete_store_page", { path: check.ids.storePage, page_title: CHECK_PAGE });
  },
  async suggest_looks(check) {
    assert.ok((await works(check, "suggest_looks", {})).suggestions.length > 0);
  },
  async update_seo(check) {
    assert.equal((await works(check, "update_seo", { title: "Check" })).seo.title, "Check");
  },
  async update_pixels(check) {
    assert.equal((await works(check, "update_pixels", { meta: null })).pixels.meta, null);
  },
  async get_photo_upload_link(check) {
    const upload = await works(check, "get_photo_upload_link", { content_type: "image/webp", size_bytes: 1000 });
    assert.ok(upload.upload_url && upload.public_url);
  },
  async save_photos_from_links(check) {
    const { photos } = await works(check, "save_photos_from_links", { links: [check.picture] });
    assert.equal(photos[0].saved, !check.isLocal, photos[0].reason);
  },
  async set_logo(check) {
    await (check.isLocal
      ? refuses(check, "set_logo", { link: check.picture }, /could not be opened/)
      : works(check, "set_logo", { link: check.picture }));
  },
  async remove_logo(check) {
    assert.equal((await works(check, "remove_logo")).store.logo_url, null);
  },
  async update_page_end(check) {
    const { page_end } = await works(check, "update_page_end", { footer: { hours: "Check" } });
    assert.deepEqual([page_end.footer.hours, page_end.notes.hidden], ["Check", false]);
  },
  async get_design(check) {
    check.ids.accent = (await works(check, "get_design")).design.palette.accent;
  },
  async change_design(check) {
    const accent = check.ids.accent === "#1f3d2c" ? "#3d1f2c" : "#1f3d2c";
    check.ids.draft = (await works(check, "change_design", { note: "Check", design: { palette: { accent } } })).draft_id;
  },
  async list_design_drafts(check) {
    const { drafts } = await works(check, "list_design_drafts");
    assert.ok(drafts.some(({ draft_id }: Json) => draft_id === check.ids.draft));
  },
  async apply_design(check) {
    await works(check, "apply_design", { draft_id: check.ids.draft, seller_approved: true });
  },
  async delete_design_draft(check) {
    await works(check, "delete_design_draft", { draft_id: check.ids.draft, seller_approved: true });
  },
  async get_design_guide(check) {
    assert.ok((await works(check, "get_design_guide")).guide_code);
  },
  async save_design_draft(check) {
    await refuses(check, "save_design_draft", { guide_code: "000000000000", idea: "A check of the tools.", design: (await works(check, "get_design")).design }, /get_design_guide/);
  },
  async list_orders(check) {
    assert.ok(Array.isArray((await works(check, "list_orders")).orders));
  },
  async get_sales_summary(check) {
    assert.equal((await works(check, "get_sales_summary")).days, 30);
  },
  async update_order_status(check) {
    await refuses(check, "update_order_status", { order_id: "000000000000000000000000", status: "confirmed" }, /not found/i);
  },
  async list_page_templates(check) {
    assert.ok((await works(check, "list_page_templates")).templates.length > 0);
  },
  async create_landing_page(check) {
    const { page } = await works(check, "create_landing_page", { template: "quick-offer", locale: "en", name: CHECK_PAGE, product_id: check.ids.product });
    assert.equal(page.published, false);
    check.ids.page = page.id;
  },
  async list_landing_pages(check) {
    const { pages } = await works(check, "list_landing_pages");
    assert.ok(pages.some(({ id }: Json) => id === check.ids.page));
  },
  async get_landing_page(check) {
    assert.equal((await works(check, "get_landing_page", { page_id: check.ids.page })).page.name, CHECK_PAGE);
  },
  async update_landing_page(check) {
    const { page } = await works(check, "update_landing_page", { page_id: check.ids.page, version: await pageVersion(check), theme: "ink" });
    assert.equal(page.theme, "ink");
  },
  async undo_landing_page(check) {
    assert.notEqual((await works(check, "undo_landing_page", { page_id: check.ids.page })).page.theme, "ink");
  },
  async link_landing_page(check) {
    const { page } = await works(check, "link_landing_page", { page_id: check.ids.page, version: await pageVersion(check), linked: false });
    assert.equal(page.linked, false);
  },
  async publish_landing_page(check) {
    await refuses(check, "publish_landing_page", { page_id: check.ids.page, version: await pageVersion(check), published: true }, /seller_approved/);
  },
  async delete_landing_page(check) {
    await refuses(check, "delete_landing_page", { page_id: check.ids.page, page_name: "Another" }, /nothing was deleted/);
    await works(check, "delete_landing_page", { page_id: check.ids.page, page_name: CHECK_PAGE });
  },
  async delete_product(check) {
    await refuses(check, "delete_product", { product_id: check.ids.product, product_name: "Another" }, /nothing was deleted/);
    await works(check, "delete_product", { product_id: check.ids.product, product_name: CHECK_PRODUCT });
  },
};
