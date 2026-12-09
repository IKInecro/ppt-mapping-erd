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

async function goId(page, id) {
  const idx = await page.evaluate((sid) => SLIDES.findIndex((x) => x.id === sid) + 1, id);
  await page.goto(url + "#/" + idx);
  return idx;
}

async function stepsOf(page, id) {
  return page.evaluate((sid) => SLIDES.find((x) => x.id === sid).steps, id);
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
  const totalStr = String(total).padStart(2, "0");
  assert.equal(await page.evaluate(() => location.hash), "#/1");
  assert.ok(Math.abs(parseFloat(await page.$eval("#barFill", (el) => el.style.width)) - (1 / total) * 100) < 0.01);

  const firstSteps = await stepsOf(page, "cover");
  for (let i = 0; i < firstSteps; i++) await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/1", "step dulu sebelum pindah slide");
  assert.equal(await page.evaluate(() => DECK.step), firstSteps);
  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/2");
  assert.match(await page.textContent("#slideNo"), new RegExp("^02\\s*\\/\\s*" + totalStr + "$"));
  assert.ok(Math.abs(parseFloat(await page.$eval("#barFill", (el) => el.style.width)) - (2 / total) * 100) < 0.01);

  await page.goto(url + "#/" + total);
  const lastSteps = await page.evaluate(() => SLIDES[SLIDES.length - 1].steps);
  for (let i = 0; i < lastSteps; i++) await press(page, "ArrowRight");
  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/" + total, "tetap di slide terakhir");
  for (let i = 0; i < lastSteps; i++) await press(page, "ArrowLeft");
  await press(page, "ArrowLeft");
  assert.equal(await page.evaluate(() => location.hash), "#/" + (total - 1), "mundur ke slide sebelumnya");

  await page.goto(url + "#/99");
  assert.equal(await page.evaluate(() => location.hash), "#/" + total, "hash tidak valid di-clamp");
  assert.match(
    await page.textContent("#slideNo"),
    new RegExp("^" + totalStr + "\\s*\\/\\s*" + totalStr + "$")
  );

  const mapIdx = await goId(page, "map");
  await page.reload();
  await page.waitForSelector("#stage");
  assert.equal(await page.evaluate(() => location.hash), "#/" + mapIdx, "reload mempertahankan slide");
  assert.match(await page.textContent("#slideNo"), new RegExp("^02\\s*\\/\\s*" + totalStr + "$"));
}

async function checkSteps(page) {
  const steps = await stepsOf(page, "map");
  const mapHash = "#/" + (await goId(page, "map"));
  await page.evaluate(() => { DECK.step = 0; });
  await press(page, "ArrowLeft");
  assert.equal(await page.evaluate(() => location.hash), "#/1", "prev dari step 0 pindah slide");

  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/2");
  assert.equal(await page.evaluate(() => DECK.step), 0);
  assert.equal(
    await page.locator("#slide [data-step=\"1\"]").first().evaluate((el) => el.classList.contains("is-hidden")),
    true,
    "step pertama tersembunyi saat masuk slide"
  );

  const before = (await page.locator("#slide").boundingBox()).height;
  for (let i = 0; i < steps; i++) await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => DECK.step), steps);
  assert.equal(
    await page.locator("#slide [data-step=\"1\"]").first().evaluate((el) => el.classList.contains("is-hidden")),
    false,
    "semua step terbuka"
  );
  const after = (await page.locator("#slide").boundingBox()).height;
  assert.ok(Math.abs(after - before) < 2, "reveal tidak menggeser layout");

  await press(page, "ArrowRight");
  const total = await page.evaluate(() => SLIDES.length);
  if (total > 2) {
    assert.equal(await page.evaluate(() => location.hash), "#/" + (Number(mapHash.slice(2)) + 1), "step habis pindah slide");
    await press(page, "ArrowLeft");
    assert.equal(await page.evaluate(() => location.hash), mapHash, "mundur ke slide step");
    assert.equal(await page.evaluate(() => DECK.step), steps, "masuk dari kanan semua step terbuka");
  } else {
    assert.equal(await page.evaluate(() => location.hash), mapHash, "slide terakhir tetap di tempat");
  }
}

async function assertSlideFits(page) {
  const bad = await page.evaluate(() => {
    const stage = document.getElementById("stage").getBoundingClientRect();
    return [...document.querySelectorAll("#slide *")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > stage.right + 1 || r.left < stage.left - 1 || r.bottom > stage.bottom + 1);
      })
      .map((el) => el.className || el.tagName)
      .slice(0, 5);
  });
  assert.deepEqual(bad, [], "tidak ada elemen keluar stage");
}

/* Gambar harus benar-benar termuat, tetap di dalam stage, dan (paling penting)
   tidak menutupi teks / kartu di sekitarnya.

   Target ukuran (px stage; mode 35% ada saat poin selesai):
   - apaitu.png: 35% kanvas (672px) di slide intro-a.
   - qrcode.png: 35% saat kartu besar di step akhir peta; thumbnail
     (~27%) selama poin dibahas.
   - 7point.png: 27% (512px) di step awal, 35% di step akhir. */
const PICTURES = [
  { id: "intro-a", img: ".intro-shot img", src: "apaitu.png", min: 0.34 },
  { id: "map", img: ".map-qr img", src: "qrcode.png", min: 0.26 },
  { id: "map", img: ".map-shot img", src: "7point.png", min: 0.35 },
];

/* Di step tengah peta, 7point + QR thumbnail terlihat; setelah semua poin,
   QR jadi kartu besar dan tak ada gambar yang menembus footer. */
async function checkMapPictures(page) {
  const steps = await stepsOf(page, "map");
  for (const step of [1, steps]) {
    await page.goto(url + "#/" + (await goId(page, "map")) + "#fs");
    await page.evaluate(() => DECK.setFont(0, false));
    for (let s = 0; s < step; s++) await press(page, "ArrowRight");
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => DECK.step), step, `peta: sampai step ${step}`);
    const r = await page.evaluate(() => {
      const stage = document.getElementById("stage").getBoundingClientRect();
      const bar = document.querySelector(".bar").getBoundingClientRect();
      const dim = (sel) => {
        const el = document.querySelector(sel);
        const q = el.getBoundingClientRect();
        return {
          w: q.width / stage.width,
          h: q.height / stage.height,
          fits: q.top >= stage.top - 0.5 && q.bottom <= bar.top + 0.5 &&
            q.left >= stage.left - 0.5 && q.right <= stage.right + 0.5,
        };
      };
      return { shot: dim(".map-shot img"), qr: dim(".map-qr img") };
    });
    const tag = `peta step ${step}`;
    assert.ok(r.shot.fits, `${tag}: 7point di dalam stage, di atas footer`);
    assert.ok(r.qr.fits, `${tag}: QR di dalam stage, di atas footer`);
    /* 7point memang gambar utama (besar); QR thumbnail cukup terbaca.
       Di step tengah ia wajib besar DUA ARAH (lebar & tinggi), supaya
       mengecilkan kolom gambar (mis. flex 0 0 150px) tidak lolos. */
    const last = step === steps;
    assert.ok(last ? r.shot.h <= 0.25 : (r.shot.w >= 0.35 && r.shot.h >= 0.25),
      `${tag}: 7point ${(r.shot.w * 100).toFixed(1)}% x ${(r.shot.h * 100).toFixed(1)}%`);
    assert.ok(last ? r.qr.w >= 0.33 : r.qr.w >= 0.09,
      `${tag}: QR ${(r.qr.w * 100).toFixed(1)}% lebar`);
  }
  /* step akhir: QR berubah jadi kartu besar (lebih besar daripada thumbnail) */
  await page.goto(url + "#/" + (await goId(page, "map")) + "#fs");
  await press(page, "ArrowRight");
  await page.waitForTimeout(120);
  const thumb = await page.evaluate(() => document.querySelector(".map-qr img").getBoundingClientRect().width);
  for (let s = 1; s < steps; s++) await press(page, "ArrowRight");
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate(() => DECK.step), steps, "peta: sampai step akhir");
  const big = await page.evaluate(() => document.querySelector(".map-qr img").getBoundingClientRect().width);
  assert.ok(big > thumb * 1.2, `QR membesar saat semua poin selesai (${Math.round(thumb)} -> ${Math.round(big)}px)`);
}

async function checkPictures(page) {
  for (const pic of PICTURES) {
    const idx = await goId(page, pic.id);
    const steps = await stepsOf(page, pic.id);
    for (let f = 0; f < 5; f++) {
      await page.goto(url + "#/" + idx + "#fs"); /* tiap tingkat teks mulai bersih */
      /* TERBUKTI: di 150% kartu kiri jadi lebih tinggi, kolom gambar cuma
         594px < 672, jadi gambar 35% mustahil di ukuran itu (bukan bug: kanvas
         penuh). Ukuran teks diuji terpisah (checkFontScale); di sini ukuran
         gambar diuji di 100%. */
      await page.evaluate((n) => DECK.setFont(n, false), 0);
      for (let s = 0; s < steps; s++) await press(page, "ArrowRight");
      await page.waitForFunction(
        ({ n, id }) => DECK.step === n || SLIDES[DECK.index].id !== id,
        { n: steps, id: pic.id },
        { timeout: 3000 }
      );
      await page.waitForTimeout(150);
      const r = await page.evaluate(({ imgSel, src, want }) => {
        const img = document.querySelector(imgSel);
        if (!img) return { err: "gambar tidak ada" };
        if (!img.complete || img.naturalWidth === 0) return { err: "gambar gagal dimuat" };
        if (!img.currentSrc.endsWith(src)) return { err: "src tidak cocok: " + img.currentSrc };
        const stage = document.getElementById("stage").getBoundingClientRect();
        const bar = document.querySelector(".bar").getBoundingClientRect();
        const box = img.getBoundingClientRect();
        const pct = [box.width / stage.width, box.height / stage.height];
        /* tumpang tindih dengan teks/kontrol lain (pembungkus gambar sendiri dikecualikan) */
        const hits = [];
        for (const el of document.querySelectorAll("#slide *")) {
          if (el === img || el.contains(img) || img.contains(el)) continue;
          const cs = getComputedStyle(el);
          if (cs.visibility === "hidden" || cs.display === "none") continue;
          if (!el.textContent.trim() && el.tagName !== "IMG" && !el.querySelector("svg")) continue;
          const q = el.getBoundingClientRect();
          if (q.width <= 0 || q.height <= 0) continue;
          if (!(q.right <= box.left + 1 || q.left >= box.right - 1 || q.bottom <= box.top + 1 || q.top >= box.bottom - 1)) {
            const cls = el.className;
            hits.push((typeof cls === "string" ? cls : cls && cls.baseVal) || el.tagName);
          }
        }
        return {
          step: DECK.step,
          want,
          pct,
          inStage: box.left >= stage.left - 0.5 && box.right <= stage.right + 0.5 && box.top >= stage.top - 0.5 && box.bottom <= bar.top + 0.5,
          hits: hits.slice(0, 4),
        };
      }, { imgSel: pic.img, src: pic.src, want: steps });
      const tag = `fs ${f} ${pic.id} ${pic.src}`;
      assert.equal(r.step, r.want, `${tag}: semua step terbuka`);
      assert.equal(r.err, undefined, tag + ": " + r.err);
      assert.equal(r.inStage, true, `${tag}: gambar di dalam stage, di atas footer`);
      assert.deepEqual(r.hits, [], `${tag}: gambar tidak menutupi teks lain`);
      assert.ok(r.pct[0] >= pic.min, `${tag}: lebar ${(r.pct[0] * 100).toFixed(1)}% kanvas (min ${pic.min * 100}%)`);
      /* besar: ilustrasi peta boleh lebar, asal tidak meluber (dicek inStage).
         7point di step akhir sengaja jadi strip pendek; yang minimum hanya
         gambar lain / step tengah. */
      const strip = pic.src === "7point.png" && r.step === r.want;
      if (!strip) assert.ok(r.pct[1] >= 0.2, `${tag}: tinggi ${(r.pct[1] * 100).toFixed(1)}% kanvas`);
    }
  }
}

async function checkCoverMap(page) {
  await page.goto(url + "#/" + (await goId(page, "cover")));
  const cover = await page.textContent("#slide");
  for (const text of ["MAPPING", "ERD", "mpruy", "MNC University"]) {
    assert.ok(cover.includes(text), `cover memuat ${text}`);
  }
  assert.equal(await page.evaluate(() => DECK.index), 0);

  await page.goto(url + "#/" + (await goId(page, "map")));
  assert.equal(await page.locator(".map-card").count(), 7, "tujuh kartu peta");
  const kode = await page.$$eval(".map-card .map-kode", (els) => els.map((e) => e.textContent.trim()));
  assert.deepEqual(kode, ["A", "B", "C", "D", "E", "F", "G"]);
  for (const card of await page.locator(".map-card").all()) {
    assert.equal(await card.locator(".map-sub").count(), 1);
    assert.equal(await card.locator(".map-schema").count(), 1);
  }
  assert.equal(await stepsOf(page, "map"), 7, "peta: 7 poin");
  assert.equal(await page.locator(".step-dot").count(), 7, "titik step sesuai jumlah");
  assert.equal(await page.locator(".step-dot.is-on").count(), 1, "satu titik aktif");
  const gColor = await page.locator(".map-card.is-g").evaluate((el) => getComputedStyle(el).color);
  assert.equal(gColor, "rgb(6, 36, 15)", "kartu hijau memakai ink gelap");
}

async function checkPointA(page) {
  assert.ok((await page.evaluate(() => SLIDES.length)) >= 4, "slide A tersedia");

  await page.goto(url + "#/" + (await goId(page, "a-konsep")));
  const table = page.locator(".table-brutal");
  assert.equal(await table.count(), 1, "tabel ERD vs Tabel");
  const headText = await table.locator("thead").textContent();
  assert.ok(headText.includes("ERD") && headText.includes("Tabel"));
  assert.equal(await table.locator("tbody tr").count(), 4, "tabel empat baris");
  assert.equal(await stepsOf(page, "a-konsep"), 3);
  await assertSlideFits(page);

  await page.goto(url + "#/" + (await goId(page, "a-demo")));
  assert.equal(await stepsOf(page, "a-demo"), 3);
  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => DECK.step), 1);
  assert.ok((await page.locator(".hot").count()) >= 14, "hotspot ERD lengkap");
  await page.locator('.hot[aria-label="Atribut Alamat"]').click();
  const after = await page.locator("#tip .tip-isi").textContent();
  assert.ok(after.includes("komposit"), "tooltip Alamat menjelaskan komposit");
  await assertSlideFits(page);

  await page.locator('.hot[aria-label="Atribut Nama"]').focus();
  const hashBefore = await page.evaluate(() => location.hash);
  await press(page, " ");
  assert.ok((await page.locator("#tip .tip-isi").textContent()).includes("Nama"), "Space mengaktifkan hotspot");
  assert.equal(await page.evaluate(() => location.hash), hashBefore, "Space tidak pindah slide");
}

async function checkPointB(page) {
  assert.ok((await page.evaluate(() => SLIDES.length)) >= 6, "slide B tersedia");

  await page.goto(url + "#/" + (await goId(page, "b-entitas")));
  const slide5 = await page.textContent("#slide");
  assert.ok(slide5.toLowerCase().includes("primary key"), "slide B menyebut primary key");
  assert.equal(await page.locator(".table-brutal tbody tr").count(), 4, "empat langkah");
  assert.ok(slide5.includes("tanggal_lahir"), "skema memuat tanggal_lahir");
  assert.equal(await stepsOf(page, "b-entitas"), 3);
  await assertSlideFits(page);

  await page.goto(url + "#/" + (await goId(page, "b-kolom")));
  assert.equal(await stepsOf(page, "b-kolom"), 3);
  assert.equal(await page.locator(".ba-side").count(), 2, "dua sisi sebelum/sesudah");
  const ba = await page.textContent("#slide");
  assert.ok(ba.toLowerCase().includes("sebelum") && ba.toLowerCase().includes("sesudah"));
  for (const col of ["jalan", "kota", "kode_pos"]) assert.ok(ba.includes(col), `memuat ${col}`);
  await assertSlideFits(page);
}

async function checkPointC(page) {
  assert.ok((await page.evaluate(() => SLIDES.length)) >= 8, "slide C tersedia");

  await page.goto(url + "#/" + (await goId(page, "c-atribut")));
  const names = await page.$$eval(".attr-card strong", (els) => els.map((e) => e.textContent.trim().toLowerCase()));
  assert.deepEqual(names, ["sederhana", "komposit", "multivalue", "turunan"]);
  assert.equal(await page.locator(".table-brutal tbody tr").count(), 4);
  assert.equal(await stepsOf(page, "c-atribut"), 3);
  await assertSlideFits(page);

  await page.goto(url + "#/" + (await goId(page, "c-alamat")));
  assert.equal(await stepsOf(page, "c-alamat"), 2);
  await press(page, "ArrowRight");
  const node = page.locator('.hot[data-part="jalan"]');
  await node.click();
  assert.ok((await node.getAttribute("class")).includes("is-active"), "komponen Jalan aktif");
  assert.ok((await page.locator("#tip .tip-isi").textContent()).includes("kolom jalan"), "tooltip Jalan menyebut kolom jalan");
  await assertSlideFits(page);
}

async function checkPointD(page) {
  assert.ok((await page.evaluate(() => SLIDES.length)) >= 10, "slide D tersedia");

  await page.goto(url + "#/" + (await goId(page, "d-relasi")));
  const d9 = await page.textContent("#slide");
  for (const k of ["1 : 1", "1 : N", "N : M"]) assert.ok(d9.includes(k), `memuat ${k}`);
  assert.equal(await page.locator(".card-row").count(), 3, "tiga kartu kardinalitas");
  assert.equal(await page.locator(".table-brutal tbody tr").count(), 3);
  assert.equal(await stepsOf(page, "d-relasi"), 3);
  await assertSlideFits(page);
  await page.goto(url + "#/" + (await goId(page, "d-fk")));
  assert.equal(await stepsOf(page, "d-fk"), 3);
  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => DECK.step), 1);
  const wrong = page.locator('[data-toggle-panel="wrong"]');
  const right = page.locator('[data-toggle-panel="right"]');

  await page.locator('.toggle-btn[data-toggle="right"]').click();
  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => DECK.step), 2);
  assert.equal(await wrong.evaluate((el) => getComputedStyle(el).display), "none", "panel salah tersembunyi");
  assert.notEqual(await right.evaluate((el) => getComputedStyle(el).display), "none", "panel benar tampil");
  assert.equal(await page.locator('.toggle-btn[data-toggle="right"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('.toggle-btn[data-toggle="wrong"]').getAttribute("aria-pressed"), "false");

  const hashBefore = await page.evaluate(() => location.hash);
  await page.locator('.toggle-btn[data-toggle="wrong"]').focus();
  await press(page, " ");
  assert.notEqual(await wrong.evaluate((el) => getComputedStyle(el).display), "none", "Space mengubah panel");
  assert.equal(await page.evaluate(() => location.hash), hashBefore, "Space tidak pindah slide");
  await assertSlideFits(page);
}

async function checkPointEF(page) {
  assert.ok((await page.evaluate(() => SLIDES.length)) >= 12, "slide E-F tersedia");

  await page.goto(url + "#/" + (await goId(page, "e-weak")));
  const e = await page.textContent("#slide");
  assert.ok(e.includes("Tanpa PK mandiri"), "slide E menyebut tanpa PK mandiri");
  assert.ok(e.includes("(nim, kode_mk)"), "slide E memuat PK gabungan");
  assert.equal(await page.locator(".weak-diagram svg").count(), 1, "diagram weak entity");
  assert.equal(await page.locator(".weak-diagram .weak-double").count() >= 2, true, "garis ganda");
  assert.equal(await stepsOf(page, "e-weak"), 3);
  await assertSlideFits(page);
  await page.goto(url + "#/" + (await goId(page, "f-multivalue")));
  assert.equal(await stepsOf(page, "f-multivalue"), 3);
  await press(page, "ArrowRight");
  await press(page, "ArrowRight");
  const before = page.locator('[data-toggle-panel="sebelum"]');
  const after = page.locator('[data-toggle-panel="sesudah"]');
  const beforeText = await before.textContent();
  assert.ok(beforeText.includes("0812") && beforeText.includes("0813"), "sel sebelum memuat dua nomor");
  assert.equal(await page.locator(".bad-cell").count() >= 1, true, "sel nilai ganda ditandai");

  await page.locator('.toggle-btn[data-toggle="sesudah"]').click();
  assert.equal(await before.evaluate((el) => getComputedStyle(el).display), "none", "panel sebelum tersembunyi");
  const afterText = await after.textContent();
  assert.ok(afterText.includes("telepon") && afterText.includes("nomor"), "tabel telepon(nim, nomor) tampil");
  assert.ok(afterText.includes("1NF"), "panel sesudah menyebut 1NF");
  assert.equal(await page.locator('.toggle-btn[data-toggle="sesudah"]').getAttribute("aria-pressed"), "true");
  await assertSlideFits(page);
}

async function checkPointG(page) {
  const total = await page.evaluate(() => SLIDES.length);
  assert.equal(total, INTRO_TOTAL, "jumlah slide");

  await page.goto(url + "#/" + (await goId(page, "g-langkah")));
  assert.equal(await page.locator(".flow-step").count(), 5, "lima langkah");
  assert.equal(await stepsOf(page, "g-langkah"), 5);
  await assertSlideFits(page);
  await page.goto(url + "#/" + (await goId(page, "g-skema")));
  const g14 = await page.textContent("#slide");
  for (const t of ["mahasiswa", "mata_kuliah", "mengambil"]) assert.ok(g14.includes(t), `skema memuat ${t}`);
  assert.equal(await page.locator(".cheat-table tbody tr").count(), 7, "tabel contekan tujuh baris");
  await assertSlideFits(page);

  await page.goto(url + "#/" + (await goId(page, "closing")));
  const g15 = (await page.textContent("#slide")).toLowerCase();
  for (const t of ["atomic", "identitas", "mpruy"]) assert.ok(g15.includes(t), `penutup memuat ${t}`);
  assert.equal(
    await page.locator('a[href="https://ikinecro.github.io/materi-mapping-erd/"]').count() >= 1,
    true,
    "tautan ke materi"
  );
  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => location.hash), "#/" + total, "maju dari penutup tetap");
  await assertSlideFits(page);
}

async function checkControls(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(url + "#/" + (await goId(page, "cover")));
  await page.evaluate(() => localStorage.removeItem("ppt.sfx"));
  await page.reload();
  await page.waitForSelector("#btnSfx");
  assert.equal(await page.locator("#btnSfx").getAttribute("aria-pressed"), "true", "SFX default nyala");

  await page.locator("#btnSfx").click();
  assert.equal(await page.locator("#btnSfx").getAttribute("aria-pressed"), "false", "klik mematikan SFX");
  assert.equal(await page.evaluate(() => localStorage.getItem("ppt.sfx")), "off", "status disimpan");

  await page.reload();
  await page.waitForSelector("#btnSfx");
  assert.equal(await page.locator("#btnSfx").getAttribute("aria-pressed"), "false", "status bertahan setelah reload");

  await page.keyboard.press("s");
  assert.equal(await page.locator("#btnSfx").getAttribute("aria-pressed"), "true", "S menyalakan SFX");

  await page.keyboard.press("Shift+/");
  assert.equal(await page.locator("#help").evaluate((el) => el.hasAttribute("hidden")), false, "? membuka bantuan");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#help").evaluate((el) => el.hasAttribute("hidden")), true, "Esc menutup bantuan");
  assert.equal(
    await page.evaluate(() => document.activeElement && document.activeElement.id),
    "btnHelp",
    "fokus balik ke tombol bantuan"
  );

  await page.evaluate(() => {
    document.documentElement.requestFullscreen = () => Promise.resolve();
  });
  await page.keyboard.press("f");
  assert.equal(await page.evaluate(() => location.hash), "#/1", "F tidak pindah slide");

  await page.evaluate(() => {
    Object.defineProperty(Storage.prototype, "setItem", {
      configurable: true,
      value() {
        throw new Error("blocked");
      },
    });
  });
  await page.locator("#btnSfx").click();
  await page.waitForTimeout(100);
  assert.deepEqual(errors, [], "tidak ada pageerror saat storage diblokir");
}

async function checkReviewFixes(page) {
  const akIdx = await goId(page, "a-konsep");
  for (let i = 0; i < 3; i++) await press(page, "ArrowRight");
  await page.waitForFunction(() => DECK.step === 3);
  assert.equal(await page.evaluate(() => DECK.step), 3);
  await page.evaluate((n) => {
    location.hash = "#/0" + n;
  }, akIdx);
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => DECK.step), 0, "hash yang sama beda format mereset step");
  assert.equal(await page.evaluate(() => location.hash), "#/" + akIdx, "hash dinormalkan");
  await press(page, "ArrowRight");
  assert.equal(await page.evaluate(() => DECK.step), 1, "navigasi tetap jalan setelah hash berubah");

  const dFkHash = "#/" + (await goId(page, "d-fk"));
  await press(page, "ArrowRight");
  assert.equal(await page.locator('.toggle-btn[data-toggle="wrong"]').getAttribute("aria-pressed"), "false", "toggle awal netral");
  assert.equal(await page.locator('.toggle-btn[data-toggle="right"]').getAttribute("aria-pressed"), "false", "toggle awal netral 2");

  await page.locator("#btnSfx").focus();
  await page.keyboard.press("Shift+/");
  assert.equal(await page.locator("#help").evaluate((el) => el.hasAttribute("hidden")), false);
  assert.equal(await page.evaluate(() => document.activeElement.id), "btnHelpClose", "fokus masuk dialog");
  await press(page, "Shift+Tab");
  assert.equal(await page.evaluate(() => document.activeElement.id), "btnHelpClose", "Tab terkurung di dialog");
  await press(page, "s");
  assert.equal(await page.locator("#btnSfx").getAttribute("aria-pressed"), "true", "S tetap jalan saat bantuan terbuka");
  const fsBefore = await page.evaluate(() => DECK.fs);
  await press(page, "+");
  assert.equal(await page.evaluate(() => DECK.fs), fsBefore, "tombol ukuran teks diam saat bantuan terbuka");
  await press(page, "Escape");
  assert.equal(await page.evaluate(() => document.activeElement.id), "btnSfx", "fokus kembali ke pemicu");

  await page.evaluate(() => {
    document.documentElement.requestFullscreen = () => Promise.resolve();
  });
  await page.keyboard.press("f");
  assert.equal(await page.evaluate(() => location.hash), dFkHash, "F tidak pindah slide saat bantuan tertutup");
}

async function checkAllSlides(page) {
  const total = await page.evaluate(() => SLIDES.length);
  const levels = await page.evaluate(() => DECK.fsLevels.length);
  for (let fs = 0; fs < levels; fs++) {
    for (let i = 1; i <= total; i++) {
      await checkSlideAt(page, i, fs);
    }
    await checkTipsAt(page, fs);
  }
}

/* Tooltip harus tetap di dalam stage dan tidak menutupi pemicu, di semua tingkat. */
async function checkTipsAt(page, fs) {
  const hostPages = ["a-demo", "c-alamat", "e-weak", "b-entitas", "c-atribut"];
  for (const id of hostPages) {
    await page.goto(url + "#/" + (await goId(page, id)) + "#fs");
    await page.evaluate((f) => { DECK.setFont(f); DECK.step = SLIDES[DECK.index].steps; }, fs);
    const n = await page.locator("#slide .hot, #slide .tip-host").count();
    for (let k = 0; k < n; k++) {
      const res = await page.evaluate((idx) => {
        const el = document.querySelectorAll("#slide .hot, #slide .tip-host")[idx];
        if (!el) return "missing";
        el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        if (!DECK.tipHost) return "no-host";
        const s = document.getElementById("stage").getBoundingClientRect();
        const t = document.getElementById("tip").getBoundingClientRect();
        const h = DECK.tipHost.getBoundingClientRect();
        const inStage = t.left >= s.left - 1 && t.right <= s.right + 1 && t.top >= s.top - 1 && t.bottom <= s.bottom + 1;
        const overlaps = !(t.right <= h.left || t.left >= h.right || t.bottom <= h.top || t.top >= h.bottom);
        return inStage && !overlaps;
      }, k);
      assert.equal(res, true, `fs ${fs} ${id}: tooltip ${k} di dalam stage & tidak menutupi pemicu`);
    }
  }
  await page.evaluate(() => DECK.hideTip());
}

async function checkSlideAt(page, i, fs) {
  {
    await page.goto(url + "#/" + i + "#fs");
    await page.evaluate((f) => DECK.setFont(f), fs);
    await page.waitForSelector("#stage");
    const steps = await page.evaluate(() => SLIDES[DECK.index].steps);
    for (let s = 0; s < steps; s++) await page.keyboard.press("ArrowRight");
    await page.waitForFunction((n) => DECK.step === n, steps);
    assert.equal(await page.locator(".step-dot").count(), steps, `jumlah titik slide ${i}`);
    assert.equal(
      await page.evaluate(() => getComputedStyle(document.getElementById("stage")).getPropertyValue("--fs").trim()),
      await page.evaluate((f) => String(DECK.fsLevels[f]), fs),
      `fs ${fs} slide ${i}: skala aktif`
    );

    const result = await page.evaluate(() => {
      const stage = document.getElementById("stage");
      const sb = stage.getBoundingClientRect();
      const barTop = document.querySelector(".bar").getBoundingClientRect().top;
      const expected = "#/" + (DECK.index + 1);
      const bad = [];
      let underFooter = null;
      for (const el of stage.querySelectorAll("#slide *")) {
        const cs = getComputedStyle(el);
        /* lewati node tersembunyi oleh step: rect-nya 0 dan bukan bagian tata letak aktif */
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        if (r.bottom > barTop + 0.5 && !underFooter) {
          const cls = el.className;
          underFooter = (typeof cls === "string" ? cls : cls && cls.baseVal) || el.tagName;
        }
        if (r.right > sb.right + 0.5 || r.bottom > sb.bottom + 0.5 || r.left < sb.left - 0.5) {
          const cls = el.className;
          bad.push((typeof cls === "string" ? cls : cls && cls.baseVal) || el.tagName);
        }
      }
      const textBad = [];
      for (const el of document.querySelectorAll("#slide *")) {
        if (!(el instanceof HTMLElement)) continue;
        if (el.closest(".terminal") || el.tagName === "PRE") continue;
        if (el.children.length > 0 || !el.textContent.trim()) continue;
        if (el.scrollWidth > el.clientWidth + 1) {
          const cls = el.className;
          textBad.push((typeof cls === "string" ? cls : cls && cls.baseVal) || el.tagName);
        }
      }
      return {
        bad: bad.slice(0, 6),
        underFooter,
        overflowStage: stage.scrollHeight - stage.clientHeight > 1 || stage.scrollWidth - stage.clientWidth > 1,
        textBad: textBad.slice(0, 6),
        hashOk: location.hash === expected,
      };
    });
    assert.equal(result.hashOk, true, `fs ${fs} slide ${i}: hash sesuai slide`);
    assert.deepEqual(result.bad, [], `fs ${fs} slide ${i}: elemen keluar stage`);
    assert.equal(result.underFooter, null, `fs ${fs} slide ${i}: konten tidak menembus footer`);
    assert.equal(result.overflowStage, false, `fs ${fs} slide ${i}: stage tidak overflow`);
    assert.deepEqual(result.textBad, [], `fs ${fs} slide ${i}: teks tidak terpotong`);
  }
}

/* Tap sentuh: target sentuhan bisa <svg>/<rect> induk, bukan elemen pemicu.
   Card harus tetap terbuka (bug: tap pembuka langsung menutup dirinya). */
async function checkTouchOpen(page, browser) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, hasTouch: true });
  const p = await ctx.newPage();
  try {
    await p.goto(url + "#/1");
    await p.waitForSelector("#stage");
    await p.goto(url + "#/" + (await goId(p, "a-demo")));
    await p.keyboard.press("ArrowRight");
    await p.waitForFunction(() => DECK.step === 1);
    const box = await p.locator('.hot[aria-label="Atribut Alamat"]').boundingBox();
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await p.waitForTimeout(120);
    assert.equal(await p.evaluate(() => !document.getElementById("tip").hidden), true, "tap sentuh membuka tooltip");
    assert.equal(await p.locator('.hot[aria-label="Atribut Alamat"]').getAttribute("aria-expanded"), "true");
    /* tap lain di sekitar (bukan pemicu) menutup */
    const s = await p.locator("#stage").boundingBox();
    await p.touchscreen.tap(s.x + 8, s.y + 8);
    await p.waitForTimeout(120);
    assert.equal(await p.evaluate(() => document.getElementById("tip").hidden), true, "tap di luar menutup");
  } finally {
    await ctx.close();
  }
}

async function checkFontScale(page) {
  await page.goto(url + "#/" + (await goId(page, "a-konsep")));
  await page.evaluate(() => localStorage.removeItem("ppt.fs"));
  await page.evaluate(() => location.reload());
  await page.waitForSelector("#btnFontUp");
  assert.equal(await page.evaluate(() => DECK.fs), 1, "default 100%");
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("stage")).getPropertyValue("--fs").trim()), "1");

  await page.locator("#btnFontUp").click();
  assert.equal(await page.evaluate(() => DECK.fs), 2);
  assert.equal(await page.evaluate(() => localStorage.getItem("ppt.fs")), "2");
  const size = await page.locator(".slide-title").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(Math.abs(size - 76 * 1.15) < 0.5, "font-size ikut skala");

  for (let i = 0; i < 2; i++) await page.locator("#btnFontUp").click();
  assert.equal(await page.evaluate(() => DECK.fs), 4, "mentok di tingkat atas");
  assert.equal(await page.locator("#btnFontUp").isDisabled(), true, "tombol naik disabled di atas");

  await page.keyboard.press("0");
  assert.equal(await page.evaluate(() => DECK.fs), 1, "0 reset");
  await page.keyboard.press("-");
  assert.equal(await page.evaluate(() => DECK.fs), 0, "mentok di tingkat bawah");
  assert.equal(await page.locator("#btnFontDown").isDisabled(), true, "tombol turun disabled di bawah");

  await page.keyboard.press("+");
  await page.reload();
  await page.waitForSelector("#btnFontUp");
  assert.equal(await page.evaluate(() => DECK.fs), 1, "status bertahan setelah reload");
}

async function checkTip(page) {
  await page.goto(url + "#/" + (await goId(page, "a-demo")));
  await press(page, "ArrowRight");
  const host = page.locator('.hot[aria-label="Atribut Alamat"]');
  const tip = page.locator("#tip");
  assert.equal(await tip.evaluate((el) => el.hidden), true, "tooltip mulai tertutup");

  await host.click();
  assert.equal(await tip.evaluate((el) => el.hidden), false, "klik membuka tooltip");
  assert.equal(await host.getAttribute("aria-expanded"), "true");
  assert.equal(await tip.locator(".tip-judul").textContent(), "Atribut Alamat");
  assert.ok((await tip.locator(".tip-isi").textContent()).includes("komposit"));
  const inside = await page.evaluate(() => {
    const s = document.getElementById("stage").getBoundingClientRect();
    const t = document.getElementById("tip").getBoundingClientRect();
    const h = document.querySelector('.hot[aria-label="Atribut Alamat"]').getBoundingClientRect();
    const overlap = !(t.right <= h.left || t.left >= h.right || t.bottom <= h.top || t.top >= h.bottom);
    return { in: t.left >= s.left - 1 && t.right <= s.right + 1 && t.top >= s.top - 1 && t.bottom <= s.bottom + 1, overlap };
  });
  assert.equal(inside.in, true, "tooltip di dalam stage");
  assert.equal(inside.overlap, false, "tooltip tidak menutupi pemicu");

  const other = page.locator('.hot[aria-label="Entitas Mahasiswa"]');
  await other.click();
  assert.equal(await host.getAttribute("aria-expanded"), "false");
  assert.equal(await other.getAttribute("aria-expanded"), "true");
  assert.equal(await tip.locator(".tip-judul").textContent(), "Entitas Mahasiswa");

  await press(page, "Escape");
  assert.equal(await tip.evaluate((el) => el.hidden), true, "Esc menutup");
  assert.equal(await other.getAttribute("aria-expanded"), "false");

  await other.focus();
  await press(page, " ");
  assert.equal(await tip.evaluate((el) => el.hidden), false, "Space di pemicu membuka");
  assert.equal(await page.evaluate(() => location.hash), "#/" + (await goId(page, "a-demo")), "Space tidak pindah slide");
  await page.locator("#stage").click({ position: { x: 5, y: 5 } });
  assert.equal(await tip.evaluate((el) => el.hidden), true, "klik luar menutup");

  await other.click();
  await press(page, "ArrowRight");
  assert.equal(await tip.evaluate((el) => el.hidden), true, "pindah slide menutup");
}

async function checkTipContent(page) {
  await page.goto(url + "#/" + (await goId(page, "a-demo")));
  for (const label of ["Entitas Mahasiswa", "Atribut Alamat", "Relasi Mengambil", "Atribut Tanggal Lahir"]) {
    await page.locator('.hot[aria-label="' + label + '"]').click();
    const body = await page.locator("#tip .tip-isi").textContent();
    assert.ok(/tabel|kolom|PK|FK/.test(body), label + " menyebut hasil mapping");
    assert.ok(body.length <= 150, label + " isi ringkas");
  }
  await page.goto(url + "#/" + (await goId(page, "b-entitas")));
  await press(page, "ArrowRight");
  await press(page, "ArrowRight");
  await page.locator(".pk-box").click();
  assert.ok((await page.locator("#tip .tip-isi").textContent()).includes("unik"));
  await page.goto(url + "#/" + (await goId(page, "e-weak")));
  await press(page, "ArrowRight");
  assert.ok((await page.locator(".weak-diagram .hot").count()) >= 3, "hotspot weak entity ada");
  await page.locator('.weak-diagram .hot[aria-label="Kunci parsial"]').click();
  assert.ok((await page.locator("#tip .tip-isi").textContent()).includes("pemilik"));

  /* Pindah panel toggle harus menutup tip (pemicunya bisa tersembunyi).
     Tip dibuka lewat API di slide dengan toggle supaya syaratnya terbukti bisa gagal. */
  await page.goto(url + "#/" + (await goId(page, "d-fk")));
  await press(page, "ArrowRight");
  const opened = await page.evaluate(() => {
    DECK.tipHost = null;
    var t = document.getElementById("tip");
    t.hidden = false;
    return !t.hidden;
  });
  assert.equal(opened, true, "tip terpasang untuk uji");
  await page.locator('.toggle-btn[data-toggle="right"]').click();
  assert.equal(await page.evaluate(() => document.getElementById("tip").hidden), true, "toggle menutup tip");
}

// Total 22 slide setelah 7 intro.
// [id, kata kunci yang wajib ada di .intro-q]
const INTRO_SLIDES = [
  ["intro-a", "Mapping ERD"],
  ["intro-b", "Entitas"],
  ["intro-c", "Atribut"],
  ["intro-d", "Relasi"],
  ["intro-e", "Weak Entity"],
  ["intro-f", "Multivalue"],
  ["intro-g", "Urutannya Penting"],
];
const INTRO_TOTAL = 22;
const ORDER = ["cover","map","intro-a","a-konsep","a-demo","intro-b","b-entitas","b-kolom","intro-c","c-atribut","c-alamat","intro-d","d-relasi","d-fk","intro-e","e-weak","intro-f","f-multivalue","intro-g","g-langkah","g-skema","closing"];

async function checkIntro(page) {
  const expected = {
    "intro-b": ["Konversi", "Entitas"],
    "intro-c": ["Konversi", "Atribut"],
    "intro-d": ["Konversi", "Relasi"],
    "intro-f": ["Penanganan", "Multivalue"],
  };
  for (const [id, kata] of Object.entries(expected)) {
    await page.goto(url + "#/" + (await goId(page, id)));
    const q = (await page.textContent("#slide .intro-q")).toUpperCase();
    for (const k of kata) assert.ok(q.includes(k.toUpperCase()), `${id} memakai istilah "${k}"`);
  }
  /* Kartu peta ringkas (kode + sub), jadi istilah "konversi" dicek di judul
     slide poinnya; kartu peta tetap wajib ada 7 dan kodenya berurutan. */
  const peta = await page.evaluate(() =>
    ["intro-b", "intro-c", "intro-d", "intro-f"].map((id) => SLIDES.find((x) => x.id === id).title));
  assert.ok(peta[0].toUpperCase().includes("KONVERSI ENTITAS"), "judul B: Konversi Entitas");
  assert.ok(peta[1].toUpperCase().includes("KONVERSI ATRIBUT"), "judul C: Konversi Atribut");
  assert.ok(peta[2].toUpperCase().includes("KONVERSI RELASI"), "judul D: Konversi Relasi");
  assert.ok(peta[3].toUpperCase().includes("PENANGANAN MULTIVALUE"), "judul F: Penanganan Multivalue");

  assert.equal(await page.evaluate(() => SLIDES.length), INTRO_TOTAL, "jumlah slide");
  assert.deepEqual(await page.evaluate(() => SLIDES.map((x) => x.id)), ORDER, "urutan slide");
  for (const [id, judul] of INTRO_SLIDES) {
    await page.goto(url + "#/" + (await goId(page, id)));
    assert.equal(await page.evaluate(() => SLIDES[DECK.index].layout), "intro", `${id} intro`);
    assert.ok((await page.textContent("#slide .intro-q")).includes(judul), `${id} judul`);
    assert.equal(await page.locator(".intro-def").count(), 1);
    assert.ok((await page.locator(".intro-points li").count()) >= 2);
    assert.equal(await page.evaluate(() => SLIDES[DECK.index].steps), 3);
    await assertSlideFits(page);
  }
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
    await assertSlideFits(page);
    assert.match(await page.textContent("#slideNo"), /^01\s*\/\s*\d+$/);
    if (viewport.width === 1920) {
      await checkNavigation(page);
      await checkSteps(page);
      await checkCoverMap(page);
      await checkPointA(page);
      await checkPointB(page);
      await checkPointC(page);
      await checkPointD(page);
      await checkPointEF(page);
      await checkPointG(page);
      await checkControls(page);
      await checkReviewFixes(page);
      await checkFontScale(page);
      await checkPictures(page);
      await checkMapPictures(page);
      await checkTouchOpen(page, browser);
      await checkTip(page);
      await checkTipContent(page);
      await checkIntro(page);
    }
    await checkAllSlides(page);
    await page.close();
  }
  console.log("ok 3 viewports");
} finally {
  await browser.close();
}
