import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = require(process.env.PLAYWRIGHT_PATH || "/home/jawaa/flow-app/node_modules/playwright");
}
const { chromium } = playwright;

const url = pathToFileURL(path.resolve("index.html")).href;

async function openDeck(page) {
  await page.goto(url);
  await page.waitForSelector("#stage");
}

async function press(page, key) {
  await page.keyboard.press(key);
}

async function assertNoOverflow(page, viewport) {
  const vw = viewport.width;
  const vh = viewport.height;
  assert.equal(await page.locator("#stage").count(), 1, "stage ada");
  const box = await page.locator("#stage").boundingBox();
  assert.ok(box.width <= vw + 1 && box.height <= vh + 1, `stage muat viewport ${vw}x${vh}`);
  assert.ok(Math.abs(box.width / box.height - 16 / 9) < 0.01, "rasio 16:9");
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight),
    true,
    "halaman tidak scroll"
  );
}

const browser = await chromium.launch();
try {
  for (const viewport of [
    { width: 1920, height: 1080 },
    { width: 1440, height: 900 },
    { width: 1280, height: 720 },
  ]) {
    const page = await browser.newPage({ viewport });
    await openDeck(page);
    await assertNoOverflow(page, viewport);
    assert.match(await page.textContent("#slideNo"), /^01\s*\/\s*\d+$/);
    await page.close();
  }
  console.log("ok 3 viewports");
} finally {
  await browser.close();
}
