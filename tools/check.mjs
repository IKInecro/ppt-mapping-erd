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

async function checkNavigation(page) {
  const total = await page.evaluate(() => SLIDES.length);
  assert.equal(await page.evaluate(() => location.hash), "#/1");
  assert.ok(Math.abs(parseFloat(await page.$eval("#barFill", (el) => el.style.width)) - (1 / total) * 100) < 0.01);

  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/2");
  assert.match(await page.textContent("#slideNo"), /^02\s*\/\s*\d+$/);
  assert.ok(Math.abs(parseFloat(await page.$eval("#barFill", (el) => el.style.width)) - (2 / total) * 100) < 0.01);

  await page.goto(url + "#/" + total);
  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/" + total, "tetap di slide terakhir");
  await press(page, "ArrowLeft");
  assert.equal(await page.evaluate(() => location.hash), "#/" + (total - 1));

  await page.goto(url + "#/99");
  assert.equal(await page.evaluate(() => location.hash), "#/" + total, "hash tidak valid di-clamp");
  assert.match(
    await page.textContent("#slideNo"),
    new RegExp("^" + String(total).padStart(2, "0") + "\\s*\\/\\s*" + String(total).padStart(2, "0") + "$")
  );

  await page.goto(url + "#/2");
  await page.reload();
  await page.waitForSelector("#stage");
  assert.equal(await page.evaluate(() => location.hash), "#/2", "reload mempertahankan slide");
  assert.match(await page.textContent("#slideNo"), /^02\s*\/\s*\d+$/);
}

async function checkSteps(page) {
  const steps = await page.evaluate(() => SLIDES[1].steps);

  await page.goto(url + "#/2");
  await page.evaluate(() => { DECK.step = 0; });
  await press(page, "ArrowLeft");
  assert.equal(await page.evaluate(() => location.hash), "#/1", "prev dari step 0 pindah slide");

  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/2");
  assert.equal(await page.evaluate(() => DECK.step), 0);
  assert.equal(
    await page.locator('[data-step="1"]').evaluate((el) => el.classList.contains("is-hidden")),
    true,
    "step pertama tersembunyi saat masuk slide"
  );

  const before = (await page.locator("#slide").boundingBox()).height;
  for (let i = 0; i < steps; i++) await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => DECK.step), steps);
  assert.equal(
    await page.locator('[data-step="1"]').evaluate((el) => el.classList.contains("is-hidden")),
    false,
    "semua step terbuka"
  );
  const after = (await page.locator("#slide").boundingBox()).height;
  assert.ok(Math.abs(after - before) < 2, "reveal tidak menggeser layout");

  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/3", "step habis pindah slide");

  await press(page, "ArrowLeft");
  assert.equal(await page.evaluate(() => location.hash), "#/2", "mundur ke slide step");
  assert.equal(await page.evaluate(() => DECK.step), steps, "masuk dari kanan semua step terbuka");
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
    if (viewport.width === 1920) {
      await checkNavigation(page);
      await checkSteps(page);
    }
    await page.close();
  }
  console.log("ok 3 viewports");
} finally {
  await browser.close();
}
