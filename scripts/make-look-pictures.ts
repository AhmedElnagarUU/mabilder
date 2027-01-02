// Makes public/looks: opens the example store of every offered look and photographs it as a phone shows it.
// Needs a build, and Playwright and sharp on this computer (not packages of the app):
//   npm run build && npx tsc -p tsconfig.generator.json
//   node --env-file=.env .generator-build/scripts/make-look-pictures.js
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { themeExamplePath } from "../src/features/designs/theme-choice";
import { lookPicture } from "../src/features/stores/look-pictures";
import { offeredStyles, storeLocales, type StoreLocale, type StoreStyle } from "../src/features/stores/types";

const PORT = 3190;
const WIDTH = 390;
// The first screen is measured on a short phone, so that more of the page fits under it.
const SCREEN_HEIGHT = 560;
const PICTURE_HEIGHT = 640;
// A card is about 180 points wide on a phone, which draws up to three pixels for each.
const SAVED_WIDTH = 480;
const WORKERS = 4;

type Picture = { style: StoreStyle; locale: StoreLocale };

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
    const page = await browser.newPage({ viewport: { width: WIDTH, height: SCREEN_HEIGHT }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });

    for (let picture = waiting.shift(); picture; picture = waiting.shift()) {
      await page.goto(`http://localhost:${PORT}${themeExamplePath(picture.style, picture.locale)}`, { waitUntil: "networkidle" });
      await page.evaluate(
        "document.fonts.ready.then(() => Promise.all([...document.images].map((image) => { image.loading = 'eager'; return image.decode().catch(() => {}); })))",
      );
      const shot = await page.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: WIDTH, height: PICTURE_HEIGHT } });
      await edit(shot).resize(SAVED_WIDTH).webp({ quality: 74 }).toFile(join("public", lookPicture(picture.style, picture.locale)));
    }
  }

  await Promise.all(Array.from({ length: WORKERS }, work));
  await browser.close();
}

async function main(): Promise<void> {
  mkdirSync("public/looks", { recursive: true });

  const pictures = offeredStyles.flatMap((style) => storeLocales.map((locale) => ({ style, locale })));
  const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-p", String(PORT)], {
    stdio: ["ignore", "ignore", "inherit"],
  });

  try {
    await waitForServer();
    await photograph(pictures);
    console.log(`${pictures.length} pictures saved.`);
  } finally {
    server.kill();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
