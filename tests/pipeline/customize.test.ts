import assert from "node:assert/strict";
import { test } from "node:test";
import { offeredGrids } from "../../src/features/designs/check-parts";
import { listOf, partOf, screenOf, type Screen } from "../../src/features/designs/components/customize/screen";
import { checkOwnDesign } from "../../src/features/designs/own-design";
import { finishedSection, moveItem, sectionProblem, shownSection } from "../../src/features/designs/own-sections";
import { buildStarters, type StarterTexts } from "../../src/features/designs/starters";
import { readPixels } from "../../src/features/designs/components/customize/logo-file";
import type { PublicProduct } from "../../src/features/products/types";
import { isLogoFaint, plateColor, storeIcon } from "../../src/features/storefront/logo";
import type { DesignSection, StoreDesign } from "../../src/features/stores/design";
import { readyEnding, toEnding } from "../../src/features/stores/ending";
import type { StoreLogo } from "../../src/features/stores/logo";
import { storeCategories } from "../../src/features/stores/niches";
import { readyDesigns } from "../../src/features/stores/ready-designs";
import { storeStyles } from "../../src/features/stores/types";

const withPhoto = Array.from({ length: 4 }, () => ({ photos: ["https://example.com/a.jpg"] }));
const design: StoreDesign = { ...readyDesigns.atelier.design, name: "Mine", sections: [{ type: "products" }] };

test("every ready look is allowed as the seller's own design", () => {
  for (const style of storeStyles) {
    assert.deepEqual(checkOwnDesign({ ...design, ...readyDesigns[style].design }, withPhoto), [], style);
  }
});

test("unreadable colours and parts the shop has no photos or products for are refused", () => {
  const codes = (changes: Partial<StoreDesign>, products: { photos: string[] }[] = withPhoto) =>
    checkOwnDesign({ ...design, ...changes }, products).map((issue) => issue.code);

  assert.deepEqual(codes({ palette: { ...design.palette, ink: "#bbbbbb" } }), ["faint_text"]);
  assert.deepEqual(codes({ palette: { ...design.palette, accent: design.palette.background } }), ["invisible_color"]);
  assert.deepEqual(codes({ hero: "product" }, []), ["hero_needs_photo"]);
  assert.deepEqual(codes({ grid: "rail" }, withPhoto.slice(1)), ["grid_needs_products"]);
});

const texts: StarterTexts = {
  headline: "Made by hand", storyTitle: "About Nour", storyText: "Small batches.", bannerTitle: "Your offer here", bannerText: "Until when.",
  ticker: ["Cash on delivery", "Order from your phone"], questionsTitle: "Questions", questions: [{ question: "How do I pay?", answer: "On delivery." }],
};
const product = (id: string, category: string, photos = [`https://example.com/${id}.jpg`]) => ({ id, category, photos, soldOut: false }) as unknown as PublicProduct;
const starters = buildStarters({ category: "handmade" }, [product("p1", "Bags"), product("p2", "Home")], texts);

test("every ready part can be shown as it is, for every kind of store", () => {
  for (const category of storeCategories) {
    for (const starter of Object.values(buildStarters({ category }, [], texts))) {
      assert.ok(finishedSection(starter), `${category} ${starter.type}`);
    }
  }
});

test("a part the store has nothing for cannot be added", () => {
  const empty = buildStarters({ category: "gifts" }, [], texts);
  assert.deepEqual([empty.featured, empty.categories], [undefined, undefined]);
  assert.deepEqual([starters.featured, starters.categories], [{ type: "featured", productId: "p1" }, { type: "categories" }]);
});

test("example words of an offer cannot be published, unless the part is switched off", () => {
  const banner = starters.banner as DesignSection;
  assert.equal(sectionProblem(banner, starters), "example_offer");
  assert.equal(sectionProblem({ ...banner, title: "Summer sale" } as DesignSection, starters), "example_offer");
  assert.equal(sectionProblem({ ...banner, title: "Summer sale", text: "" } as DesignSection, starters), null);
  assert.equal(sectionProblem({ ...banner, hidden: true } as DesignSection, starters), null);
});

test("an emptied field is a problem, and the preview shows the ready words meanwhile", () => {
  const story: DesignSection = { type: "story", title: "", text: "Since 2019." };
  assert.equal(sectionProblem(story, starters), "unfinished");
  assert.deepEqual(shownSection(story, starters), { ...starters.story, title: "About Nour", text: "Since 2019." });

  const asked: DesignSection = { type: "questions", title: "Q", items: [{ question: "A?", answer: "B" }, { question: "C?", answer: "" }] };
  assert.equal(sectionProblem(asked, starters), "unfinished");
  assert.deepEqual(shownSection(asked, starters), { type: "questions", title: "Q", items: [{ question: "A?", answer: "B" }] });
});

test("a logo that cannot be seen on the page is found, and a background helps", () => {
  const logo: StoreLogo = { url: "https://example.com/l.png", width: 100, height: 100, size: "medium", color: "#ffffff", plate: false };
  const look = { palette: design.palette, header: "classic", hero: "split" } as const;

  assert.equal(isLogoFaint(logo, look), true);
  assert.equal(isLogoFaint({ ...logo, plate: true }, look), false);
  assert.equal(isLogoFaint({ ...logo, color: null }, look), false);
  assert.equal(isLogoFaint({ ...logo, color: "#101010" }, look), false);
  assert.equal(isLogoFaint({ ...logo, color: "#303030" }, { ...look, header: "overlay", hero: "cover" }), true);
  assert.deepEqual([plateColor(logo), plateColor({ ...logo, color: "#101010" })], ["#161616", "#ffffff"]);
});

test("the browser icon is a square logo, or the first letter for a long one", () => {
  const store = { name: "نور", style: "atelier", accent: null, design: null } as const;
  const logo: StoreLogo = { url: "https://example.com/l.png", width: 100, height: 100, size: "medium", color: null, plate: false };

  assert.equal(storeIcon({ ...store, logo: null }), undefined);
  assert.equal(storeIcon({ ...store, logo }), logo.url);
  assert.match(decodeURIComponent(storeIcon({ ...store, logo: { ...logo, width: 500 } }) ?? ""), />ن<\/text>/);
});

test("empty edges of a logo are cut and its colour is measured", () => {
  // 4 x 3 pixels with two red ones in the middle, one of them see-through at the corner of the drawn area.
  const data = new Uint8ClampedArray(4 * 3 * 4);
  for (const [x, y] of [[1, 0], [2, 1]]) {
    data.set([200, 0, 0, 255], (y * 4 + x) * 4);
  }

  assert.deepEqual(readPixels({ data, width: 4, height: 3 }), { box: { left: 1, top: 0, width: 2, height: 2 }, color: "#c80000" });
  assert.equal(readPixels({ data: new Uint8ClampedArray(16).fill(255), width: 2, height: 2 }).color, null);
});

test("empty optional fields and empty lines are left out", () => {
  assert.deepEqual(finishedSection({ type: "products", title: "  " }), { type: "products" });
  assert.deepEqual(finishedSection({ type: "story", title: " Us ", text: "Since 2019.", photoUrl: "" }), {
    type: "story", title: "Us", text: "Since 2019.",
  });
  assert.deepEqual(finishedSection({ type: "ticker", items: ["One", "", "Two", " "] }), { type: "ticker", items: ["One", "Two"] });
});

test("a section moves by one place and never out of the list", () => {
  assert.deepEqual(moveItem(["a", "b", "c"], 2, 1), ["a", "c", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 0, -1), ["a", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 1, 2), ["a", "b"]);
});

test("a part tapped on the store opens its own settings, and the settings mark that part", () => {
  for (const part of ["top", "logo", "menu", "hero", "info", "footer", "0", "7"]) {
    assert.equal(partOf(screenOf(part)), part);
    assert.equal(listOf(screenOf(part)), "page");
  }

  const whole: Screen["name"][] = ["page", "style", "add", "colors", "letters"];
  assert.deepEqual(whole.map((name) => partOf({ name } as Screen)), whole.map(() => null));
  assert.equal(partOf(null), null);
  assert.deepEqual([listOf({ name: "colors" }), listOf({ name: "add" })], ["style", "page"]);
});

test("product lists that look the same on a phone are offered once", () => {
  assert.equal(offeredGrids(5).includes("lead"), true);
  assert.equal(offeredGrids(6).includes("lead"), false);
  assert.equal(offeredGrids(5).includes("mosaic"), false);
});

test("the end of a page saved before the top line existed is kept as it was", () => {
  const { top, menu, footer, notes } = structuredClone(readyEnding);
  const { whatsapp, ...olderFooter } = { ...footer, about: "Since 2019" };
  const read = toEnding({ notes, footer: olderFooter });

  assert.equal(read.footer.about, "Since 2019");
  assert.deepEqual([read.top, read.menu, read.footer.whatsapp], [top, menu, whatsapp]);
  assert.equal(JSON.stringify(toEnding(readyEnding)), JSON.stringify(readyEnding));
});
