// Makes public/looks: opens a store in every ready look and photographs it as a phone shows it.
// Needs a build without NEXT_PUBLIC_STORES_DOMAIN, and Playwright on this computer (not a package of the app):
//   npm run build && npx tsc -p tsconfig.generator.json
//   node --env-file=.env .generator-build/scripts/make-look-pictures.js
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { ProductModel } from "../src/features/products/model";
import { pictureFamilies, picturePath, stylesOfFamily, type PictureFamily } from "../src/features/stores/look-pictures";
import { StoreModel } from "../src/features/stores/model";
import { nichePhoto, stylesFor, type StoreCategory } from "../src/features/stores/niches";
import { storeLocales, storeStyles, type StoreLocale, type StoreStyle } from "../src/features/stores/types";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";
import { connectToDatabase, disconnectFromDatabase } from "../src/shared/db/mongoose";

const PORT = 3190;
const DATABASE = "bochke_look_pictures";
const WIDTH = 390;
// The first screen is measured on a short phone, so that products show under it.
const SCREEN_HEIGHT = 560;
const PICTURE_HEIGHT = 800;
const WORKERS = 4;
const prices = [45000, 89000, 32000, 120000];
const messages = { en, ar };

type Picture = { family: PictureFamily; style: StoreStyle; locale: StoreLocale; cover: StoreCategory; slug: string };

// Looks offered side by side get different photos, as far as the family has enough of them.
function coversOf(family: PictureFamily): Map<StoreStyle, StoreCategory> {
  const niches: readonly StoreCategory[] = pictureFamilies[family];
  const covers = new Map<StoreStyle, StoreCategory>();

  for (const style of stylesOfFamily(family, storeStyles)) {
    const beside = niches.filter((niche) => stylesFor(niche).includes(style)).flatMap((niche) => stylesFor(niche));
    const uses = (niche: StoreCategory) =>
      beside.filter((other) => covers.get(other) === niche).length * 10 +
      [...covers.values()].filter((cover) => cover === niche).length -
      (stylesFor(niche)[0] === style ? 5 : 0);
    covers.set(style, [...niches].sort((a, b) => uses(a) - uses(b))[0]);
  }

  return covers;
}

function listPictures(): Picture[] {
  return (Object.keys(pictureFamilies) as PictureFamily[]).flatMap((family) =>
    [...coversOf(family)].flatMap(([style, cover]) =>
      storeLocales.map((locale) => ({ family, style, locale, cover, slug: `${family}-${style}-${locale}` })),
    ),
  );
}

async function addStore({ family, style, locale, cover, slug }: Picture): Promise<void> {
  const { shop } = messages[locale];
  const store = await StoreModel.create({
    ownerId: slug, slug, style, locale, category: cover, name: shop.styles[style].name, currency: "EGP", whatsapp: "201000000000", published: true,
  });
  const goods = pictureFamilies[family].filter((niche) => niche !== cover);
  const products = prices.map((price, index) => {
    const niche = goods[index % goods.length];
    return { storeId: String(store._id), name: shop.categories[niche], price, stock: 9, photos: [nichePhoto(niche)] };
  });

  await ProductModel.insertMany(products);
}

async function waitForServer(): Promise<void> {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await fetch(`http://localhost:${PORT}/robots.txt`).then((response) => response.ok, () => false)) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error("The server did not start.");
}

async function photograph(pictures: Picture[]): Promise<void> {
  // Tools of the person who runs this, so the app does not depend on them.
  const [playwright, sharp] = ["playwright", "sharp"];
  const { chromium } = await import(playwright);
  const { default: edit } = await import(sharp);
  const browser = await chromium.launch();
  const waiting = [...pictures];

  async function work(): Promise<void> {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: SCREEN_HEIGHT }, reducedMotion: "reduce" });

    for (let picture = waiting.shift(); picture; picture = waiting.shift()) {
      await page.goto(`http://localhost:${PORT}/store/${picture.slug}`, { waitUntil: "networkidle" });
      await page.evaluate(
        "document.fonts.ready.then(() => Promise.all([...document.images].map((image) => { image.loading = 'eager'; return image.decode().catch(() => {}); })))",
      );
      await page.addStyleTag({ content: ".s-whatsapp { visibility: hidden }" });
      const shot = await page.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: WIDTH, height: PICTURE_HEIGHT } });
      await edit(shot).resize(330).webp({ quality: 72 }).toFile(join("public", picturePath(picture.family, picture.style, picture.locale)));
    }
  }

  await Promise.all(Array.from({ length: WORKERS }, work));
  await browser.close();
}

async function main(): Promise<void> {
  process.env.MONGODB_DB_NAME = DATABASE;
  mkdirSync("public/looks", { recursive: true });

  const pictures = listPictures();
  const mongo = await connectToDatabase();
  const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-p", String(PORT)], {
    env: { ...process.env, EMAIL_TRANSPORT: "none" },
    stdio: ["ignore", "ignore", "inherit"],
  });

  try {
    await mongo.connection.dropDatabase();
    await Promise.all(pictures.map(addStore));
    await waitForServer();
    await photograph(pictures);
    console.log(`${pictures.length} pictures saved.`);
  } finally {
    server.kill();
    await mongo.connection.dropDatabase();
    await disconnectFromDatabase();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
