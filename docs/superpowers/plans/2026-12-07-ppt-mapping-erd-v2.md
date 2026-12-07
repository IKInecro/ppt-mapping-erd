# Deck v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tambah kontrol ukuran teks (5 tingkat), ganti caption deskripsi dengan tooltip melayang yang nempel di elemen yang diklik, dan sisipkan 7 slide intro "Apa itu X?" ke deck, lalu bawa teks yang sama ke repo `materi-mapping-erd`.

**Architecture:** Semua tipografi isi slide dipindah ke `calc(<px> * var(--fs))` dengan `--fs` di `#stage`; satu modul `tip` di `js/app.js` memposisikan `#tip` di dalam stage; slide intro ditambahkan ke `js/slides.js` dengan arketipe `intro` di CSS. Tanpa dependency, tanpa build.

**Tech Stack:** HTML/CSS/JS native, Playwright untuk harness (`tools/check.mjs`), GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-07-ppt-mapping-erd-v2-design.md` (baca bersama `2026-12-07-ppt-mapping-erd-design.md` untuk v1).

## Global Constraints

- Tanpa dependency, tanpa build step; file static saja.
- Desktop 16:9, 1 slide = 1 layar, tanpa scroll; stage 1920×1080 di-scale `min(vw/1920, vh/1080)`.
- UKURAN TEKS: hanya 85/100/115/130/150%, default 100% (indeks 2), `localStorage["ppt.fs"]`.
- Ukuran teks isi (`#slide` dan turunannya) wajib `calc(<px> * var(--fs))`; chrome, footer, overlay bantuan, `#tip` tetap px.
- Langkah reveal memakai `.is-hidden` (`visibility:hidden`), bukan `display:none`; jumlah elemen `[data-step="1"]` per slide tetap 1.
- Tooltip: buka saat klik (`aria-expanded="true"`), pindah saat klik lain, tutup saat klik luar atau `Esc`; posisi selalu di dalam stage; tidak menutupi pemicu.
- Teks intro/storyline mengikuti §5.2 spec; deck adalah sumber tunggal untuk repo materi.
- Konten `js/slides.js` untuk slide A–G, urutan, dan nomor slide ke-22 tetap.
- Harness: `node tools/check.mjs` harus lulus "ok 3 viewports" di setiap task.
- Playwright dari `/home/jawaa/flow-app/node_modules/playwright` (fallback yang sudah ada di harness).
- Commit kecil per task, pesan Conventional Commits.

## Review Focus

- Memperbesar teks 150% di 1280×720: stage tidak boleh scroll dan tidak ada teks terpotong — harness mengiterasi 3 viewport × 5 tingkat.
- Pindah slide saat tooltip terbuka (tombol `→` lalu `←`, atau klik peta): tooltip harus tertutup, tidak menggantung.
- Klik pemicu di dekat tepi kanan/bawah stage: tooltip flip/clamp, panah tetap menunjuk pemicu, tidak menutupi elemen.
- Tooltip saat focus keyboard (Tab + Space) lalu `Esc`: fokus kembali ke pemicu, `aria-expanded` kembali `false`.
- Sinkron repo materi: teks yang sama dengan deck, quiz tidak muncul, tidak ada regresi SFX/theme/navigasi.

---

### Task 1: Token `--fs`, skala font, dan tombol A−/A+

**Files:**
- Modify: `index.html`, `css/style.css`, `js/app.js`, `tools/check.mjs`

**Interfaces:**
- Consumes: `DECK`, `storeGet`/`storeSet`, `play(name)`, `.chrome-actions`.
- Produces: `--fs` di `#stage` (`1` default); `DECK.fs` (indeks 0–4); `#btnFontDown`, `#btnFontUp`; `setFont(i)`; `localStorage["ppt.fs"]` = indeks string.

- [ ] **Step 1: Uji font yang gagal**

Tambah ke `tools/check.mjs`:

```js
async function checkFontScale(page) {
  await page.goto(url + "#/2");
  await page.evaluate(() => localStorage.removeItem("ppt.fs"));
  await page.reload();
  await page.waitForSelector("#btnFontUp");
  assert.equal(await page.evaluate(() => DECK.fs), 2, "default 100%");
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("stage")).getPropertyValue("--fs").trim()), "1");

  await page.locator("#btnFontUp").click();
  assert.equal(await page.evaluate(() => DECK.fs), 3);
  assert.equal(await page.evaluate(() => localStorage.getItem("ppt.fs")), "3");
  const size = await page.locator(".slide-title").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(Math.abs(size - 76 * 1.15) < 0.5, "font-size ikut skala");

  for (let i = 0; i < 4; i++) await page.locator("#btnFontUp").click();
  assert.equal(await page.evaluate(() => DECK.fs), 4, "mentok di tingkat atas");
  assert.equal(await page.locator("#btnFontUp").isDisabled(), true, "tombol naik disabled di atas");

  await page.keyboard.press("0");
  assert.equal(await page.evaluate(() => DECK.fs), 2, "0 reset");
  await page.keyboard.press("-");
  await page.keyboard.press("-");
  await page.keyboard.press("-");
  assert.equal(await page.evaluate(() => DECK.fs), 0, "mentok di tingkat bawah");
  assert.equal(await page.locator("#btnFontDown").isDisabled(), true, "tombol turun disabled di bawah");

  await page.keyboard.press("+");
  await page.reload();
  await page.waitForSelector("#btnFontUp");
  assert.equal(await page.evaluate(() => DECK.fs), 1, "status bertahan setelah reload");
}
```

Panggil `await checkFontScale(page);` di blok `viewport.width === 1920` setelah `checkReviewFixes(page)`.

- [ ] **Step 2: Jalankan, gagal**

Run: `node tools/check.mjs`
Expected: FAIL `DECK.fs` undefined / `#btnFontUp` tidak ada.

- [ ] **Step 3: Implementasi**

`index.html`: di `.chrome-actions`, sebelum `#btnHelp`, tambah:

```html
<span class="chrome-fs" role="group" aria-label="Ukuran teks">
  <button type="button" id="btnFontDown" class="chrome-btn" aria-label="Perkecil ukuran teks">A−</button>
  <span id="fsVal" class="chrome-fs-val" aria-live="polite">100%</span>
  <button type="button" id="btnFontUp" class="chrome-btn" aria-label="Perbesar ukuran teks">A+</button>
</span>
```

`js/app.js` — `var FS = [0.85, 1, 1.15, 1.3, 1.5];`; `DECK.fs` default dari `storeGet("ppt.fs", "2")` di-clamp 0–4. `setFont(i)` clamp, set `stage.style.setProperty("--fs", FS[i])`, `document.documentElement.dataset.fs = i` (untuk CSS if perlu), update `#fsVal` = `Math.round(FS[i]*100)+"%"`, `aria-label` tombol, `disabled`, `storeSet("ppt.fs", String(i))`, `DECK.fs = i`, dan panggil `hideTip()` bila tooltip ada (Task 2 menambah fungsi; sebelum Task 2 gunakan guard `if (window.DECK && DECK.hideTip) DECK.hideTip()`). Tombol klik `setFont(DECK.fs ± 1)`. Keydown global: `+`/`=` → naik, `-`/`_` → turun, `0` → reset (abaikan bila `ctrl/meta/alt`; tetap aktif saat overlay bantuan terbuka). Panggil `setFont` saat boot sebelum `render`.

`css/style.css`: `#stage { --fs: 1; }`. Tambah `.chrome-fs` (flex, gap 6px), `.chrome-fs-val` (min-width 52px, text-align center, font-display 13px). Pindahkan SEMUA 92 deklarasi `font-size` di file ke `calc(<px> * var(--fs))` — dikecualikan: `.chrome-kode`, `.chrome-title`, `.chrome-btn`, `.chrome-fs-val`, `#slideNo`, `.step-dot`, blok overlay `.help*`.

- [ ] **Step 4: Jalankan, lulus**

Run: `node tools/check.mjs`
Expected: `ok 3 viewports`.

- [ ] **Step 5: Commit**

```bash
git add index.html css/style.css js/app.js tools/check.mjs
git commit -m "feat: ukuran teks 5 tingkat dengan tombol A-/A+"
```

---

### Task 2: Modul tooltip melayang

**Files:**
- Modify: `index.html`, `css/style.css`, `js/app.js`, `js/slides.js`, `tools/check.mjs`

**Interfaces:**
- Consumes: `--fs`, pengecekan font Task 1.
- Produces: `#tip[role="tooltip"]`; `showTip(el)` (membaca `aria-label` sebagai judul, `data-info` sebagai isi, set `aria-expanded="true"` pada `el`); `hideTip()` (set `aria-expanded="false"`, kembalikan fokus bila `el` adalah `document.activeElement`? tidak — fokus sudah di el); `tipVisible()` internal; `DECK.hideTip = hideTip`.

- [ ] **Step 1: Uji tooltip yang gagal**

Tambah `checkTip(page)`:

```js
async function checkTip(page) {
  await page.goto(url + "#/4");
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
  assert.equal(await page.evaluate(() => location.hash), "#/4", "Space tidak pindah slide");
  await page.locator("#stage").click({ position: { x: 5, y: 5 } });
  assert.equal(await tip.evaluate((el) => el.hidden), true, "klik luar menutup");

  await other.click();
  await press(page, "ArrowRight");
  assert.equal(await tip.evaluate((el) => el.hidden), true, "pindah slide menutup");
}
```

Panggil setelah `checkFontScale(page)`. Ubah juga dua uji lama: `checkPointA` membaca `[data-demo-cap]` → ganti ke `#tip .tip-isi` (buka dengan klik, judul `Atribut Alamat` menyebut "komposit"); `checkPointC` bagian alamat membaca `[data-demo-cap]` → ganti ke `#tip .tip-isi` setelah klik `.hot[data-part="jalan"]`, isi memuat "kolom jalan".

- [ ] **Step 2: Jalankan, gagal**

Run: `node tools/check.mjs`
Expected: FAIL `#tip` count 0.

- [ ] **Step 3: Implementasi**

`index.html`: setelah `<main id="slide"></main>`:

```html
<div id="tip" class="tip" role="tooltip" hidden>
  <strong class="tip-judul"></strong>
  <p class="tip-isi"></p>
</div>
```

`js/app.js`: `var tipEl = document.getElementById("tip");`. `showTip(el)`:

```js
function showTip(el) {
  var title = el.getAttribute("aria-label") || "";
  var body = el.dataset.info || "";
  if (!body) return;
  tipEl.querySelector(".tip-judul").textContent = title;
  tipEl.querySelector(".tip-isi").textContent = body;
  tipEl.hidden = false;
  positionTip(el);
  var hosts = slideEl.querySelectorAll(".hot, .tip-host");
  for (var i = 0; i < hosts.length; i++) hosts[i].setAttribute("aria-expanded", String(hosts[i] === el));
  el.classList.add("is-active");
  if (window.DECK) DECK.tipHost = el;
}
```

`hideTip()`: `tipEl.hidden = true`, semua `.hot, .tip-host` `aria-expanded="false"` (dan hapus `is-active`), `DECK.tipHost = null`.

`positionTip(el)`: `s = stage.getBoundingClientRect()`, `r = el.getBoundingClientRect()`, `tw = tipEl.offsetWidth`, `th = tipEl.offsetHeight`, margin 24, gap 14. `top = r.bottom - s.top + gap`; bila `top + th > s.height - 24` → `top = r.top - s.top - th - gap` dan set `data-place="top"`, else `data-place="bottom"`. `left = r.left - s.left + r.width / 2 - tw / 2`, clamp ke `[24, s.width - tw - 24]`; panah: `arrowX = r.left - s.left + r.width / 2 - left`, set `--arrow-x` ke css var (clamp 16..tw-16). Set `tipEl.style.top/left`.

Panggil `positionTip(DECK.tipHost)` saat `window resize` (sudah ada listener `fit`).

Klik delegasi: ganti `showInfo`/hot handler. Elemen pemicu = `e.target.closest(".hot, .tip-host")`; bila ketemu → `showTip(el)`; bila `!e.target.closest("#tip")` dan tip terbuka → `hideTip()`. Hapus `showInfo`, `[data-demo-cap]` lookup. Keydown: `Escape` saat tip terbuka → `hideTip()`; `Space`/`Enter` pada `.hot, .tip-host` → `showTip`; `ArrowRight/Left` dsb. → `hideTip()` sebelum `next()`/`prev()` (atau di `render()`).

`render()`: panggil `hideTip()` di awal.

`js/slides.js`: hapus `<p class="demo-cap" data-demo-cap ...>` di slide 5 (a-demo) dan slide 11 (c-alamat); ganti dengan `<p class="demo-hint">Klik elemen untuk detail</p>` (slide 8 alamat) dan slide 5 tidak perlu hint (panah teks di lead sudah "Klik kotak, elips, atau belah ketupat").

`css/style.css`: hapus `.demo-cap` dan `.alamat-split .demo-cap`; tambah:

```css
.demo-hint { margin: 14px 0 0; font-family: var(--font-mono); font-size: calc(14px * var(--fs)); color: var(--muted); }
.tip {
  position: fixed; z-index: 80; max-width: 460px; width: max-content;
  padding: 14px 18px; border: var(--line); background: var(--white);
  box-shadow: var(--shadow-sm); pointer-events: none;
}
.tip[hidden] { display: none; }
.tip-judul { display: block; font-family: var(--font-display); font-size: 13px; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 6px; }
.tip-isi { margin: 0; font-size: 17px; line-height: 1.4; }
.tip::after { content: ""; position: absolute; left: var(--arrow-x, 50%); width: 14px; height: 14px; background: var(--white); border: 3px solid var(--ink); transform: rotate(45deg); }
.tip[data-place="bottom"]::after { top: -10px; border-right: 0; border-bottom: 0; }
.tip[data-place="top"]::after { bottom: -10px; border-left: 0; border-top: 0; }
```

Karena `#tip` `position: fixed` di dalam `#stage` yang di-transform, `left/top` harus dalam koordinat stage (sudah dihitung dari rect stage — pakai `position: absolute` di `#stage`); gunakan `position: absolute`.

- [ ] **Step 4: Jalankan, lulus**

Run: `node tools/check.mjs`
Expected: `ok 3 viewports`.

- [ ] **Step 5: Commit**

```bash
git add index.html css/style.css js/app.js js/slides.js tools/check.mjs
git commit -m "feat: tooltip melayang menggantikan caption deskripsi"
```

---

### Task 3: Tulis ulang isi tooltip (spesifik) di semua demo

**Files:**
- Modify: `js/slides.js`, `tools/check.mjs`

**Interfaces:**
- Consumes: `showTip`; struktur hotspot v1.
- Produces: `data-info` baru untuk 14 hotspot ERD, 3 node alamat; kelas `.tip-host` untuk pk-box (slide 7); hotspot SVG baru di slide 11 (weak entity).

- [ ] **Step 1: Uji isi tooltip**

Tambah `checkTipContent(page)`:

```js
async function checkTipContent(page) {
  await page.goto(url + "#/4");
  for (let i = 0; i < 3; i++) await press(page, "ArrowRight");
  for (const label of ["Entitas Mahasiswa", "Atribut Alamat", "Relasi Mengambil", "Atribut Tanggal Lahir"]) {
    await page.locator('.hot[aria-label="' + label + '"]').click();
    const body = await page.locator("#tip .tip-isi").textContent();
    assert.ok(/tabel|kolom|PK|FK/.test(body), label + " menyebut hasil mapping");
    assert.ok(body.length <= 150, label + " isi ringkas");
  }
  await page.goto(url + "#/7");
  await press(page, "ArrowRight");
  await press(page, "ArrowRight");
  await page.locator(".pk-box").click();
  assert.ok((await page.locator("#tip .tip-isi").textContent()).includes("unik"));
  await page.goto(url + "#/11");
  await press(page, "ArrowRight");
  assert.ok((await page.locator(".weak-diagram .hot").count()) >= 3, "hotspot weak entity ada");
  await page.locator('.weak-diagram .hot[aria-label="Kunci parsial"]').click();
  assert.ok((await page.locator("#tip .tip-isi").textContent()).includes("pemilik"));
}
```

- [ ] **Step 2: Jalankan, gagal**

Run: `node tools/check.mjs`
Expected: FAIL — hot sudah `data-info`, tapi aturan panjang/hotspot di slide 11 belum.

- [ ] **Step 3: Implementasi**

`js/slides.js`:
- Semua 14 `data-info` pada `ERD_CHEN`: tulis ulang ≤140 karakter, pola "X → hasil. alasan singkat (. contoh)".
- Tiga tombol alamat: `data-info` menyebut kolom + contoh `WHERE`.
- Slide 7: `<div class="pk-box" data-info="...">` → tambah `.tip-host` dan `aria-label="Primary key"`; teks NIM unik.
- Slide 11: bungkus `<svg>` diagram weak entity dengan hotspot: tambah group `.hot` persegi atas MAHASISWA (aria-label "Entitas Mahasiswa"), MATA_KULIAH, belah ketupat "Identifying relation", persegi NILAI, elips "Kunci parsial" — tiap hotspot `role="button" tabindex="0" data-info`.
- Slide 4 (ERD): `demo-hint` tidak perlu.
- Karena hotspot SVG ada di dalam `<svg>` yang tidak punya kelas `.hot` langsung, CSS hit target tidak berubah.

`tools/check.mjs`: `checkPointA`/`checkPointC` membaca `#tip .tip-isi` alih-alih caption (diubah di Task 2).

- [ ] **Step 4: Jalankan, lulus**

Run: `node tools/check.mjs`
Expected: `ok 3 viewports`.

- [ ] **Step 5: Commit**

```bash
git add js/slides.js tools/check.mjs
git commit -m "feat: isi tooltip lebih spesifik + hotspot weak entity"
```

---

### Task 4–6: Slide intro per poin

**Files:**
- Create: tidak ada.
- Modify: `js/slides.js`, `css/style.css`, `tools/check.mjs`.

**Interfaces:**
- Consumes: engine v1, `--fs`.
- Produces: `layout: "intro"`; 7 slide `intro-a`..`intro-g`; total `SLIDES.length === 22`.

### Task 4: Arketipe `intro` + intro A dan B

- [ ] **Step 1: Uji yang gagal**

`checkIntro(page)`:

```js
async function checkIntro(page) {
  assert.equal(await page.evaluate(() => SLIDES.length), 22, "dua puluh dua slide");
  for (const [i, judul] of [[3, "Apa itu Mapping ERD?"], [6, "Apa itu Entitas?"], [9, "Apa itu Atribut?"], [12, "Apa itu Relasi?"], [15, "Apa itu Weak Entity?"], [17, "Apa itu Multivalue?"], [19, "Kenapa Urutannya Penting?"]]) {
    await page.goto(url + "#/" + i);
    assert.equal(await page.evaluate(() => SLIDES[DECK.index].layout), "intro", `slide ${i} intro`);
    assert.ok((await page.textContent("#slide .intro-q")).includes(judul), `slide ${i} judul`);
    assert.ok((await page.locator(".intro-def").count()) === 1);
    assert.ok((await page.locator(".intro-points li").count()) >= 2);
    assert.equal(await page.evaluate(() => SLIDES[DECK.index].steps), 3);
    await assertSlideFits(page);
  }
}
```

Panggil setelah `checkTipContent(page)`. Sampai Task 6, `SLIDES.length` masih < 22 → FAIL (diharapkan).

- [ ] **Step 2: Jalankan, gagal**

Run: `node tools/check.mjs`
Expected: FAIL `SLIDES.length` 15 ≠ 22.

- [ ] **Step 3: Implementasi**

Tambahkan fungsi `intro({ kode, accent, q, def, points, contoh })` di `js/slides.js` yang menghasilkan:

```html
<div class="intro">
  <p class="intro-q" data-step="1">Apa itu <b>Mapping ERD</b>?</p>
  <p class="intro-def" data-step="2">…</p>
  <ul class="intro-points" data-step="2">…</ul>
  <div class="intro-contoh" data-step="3">
    <div class="intro-card"><span>di dunia nyata</span><strong>…</strong><p>…</p></div>
    <div class="intro-arrow" aria-hidden="true">→</div>
    <div class="intro-card"><span>di database</span><strong>…</strong><p>…</p></div>
  </div>
</div>
```

Isi intro A dan B memakai §5.2 spec (definisi + 3 poin + contoh dunia nyata → database).

Sisipkan intro A sebelum slide `a-konsep` (index 3/4) dan intro B sebelum `b-entitas` (index 7/8). Untuk sementara hanya 2 intro ditambah (total 17); test 22 baru lulus setelah Task 6 — di Task 4 ubah test ke `>= 17` dan `checkIntro` hanya A/B, lalu Task 6 kembalikan ke 22 dan loop penuh.

CSS `intro`:

```css
#slide[data-layout="intro"] { display: flex; flex-direction: column; }
.intro { flex: 1; display: flex; flex-direction: column; gap: 26px; justify-content: center; }
.intro-q { margin: 0; font-family: var(--font-display); font-size: calc(18px * var(--fs)); }
.intro-q b { font-family: var(--font-title); font-size: calc(56px * var(--fs)); display: block; margin-top: 6px; text-transform: uppercase; }
.intro-def { margin: 0; max-width: 1400px; font-size: calc(34px * var(--fs)); line-height: 1.3; font-weight: 700; }
.intro-points { display: flex; gap: 14px; margin: 0; padding: 0; list-style: none; }
.intro-points li { flex: 1; padding: 14px 18px; border: 2px solid var(--ink); background: var(--white); font-family: var(--font-mono); font-size: calc(16px * var(--fs)); }
.intro-contoh { display: grid; grid-template-columns: 1fr auto 1fr; gap: 28px; align-items: center; }
.intro-card { padding: 18px 22px; border: var(--line); background: var(--white); box-shadow: var(--shadow-xs); }
.intro-card span { display: block; font-family: var(--font-display); font-size: calc(12px * var(--fs)); letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
.intro-card strong { font-family: var(--font-title); font-size: calc(26px * var(--fs)); text-transform: uppercase; }
.intro-card p { margin: 6px 0 0; font-size: calc(17px * var(--fs)); }
.intro-arrow { font-family: var(--font-title); font-size: calc(56px * var(--fs)); }
```

Kartu `intro` di peta (slide 2) TIDAK ditambah. Nomor slide di footer otomatis mengikuti `SLIDES.length`.

- [ ] **Step 4: Jalankan, lulus (17 slide)**

Run: `node tools/check.mjs`
Expected: `ok 3 viewports` (dengan ekspektasi 17).

- [ ] **Step 5: Commit**

```bash
git add js/slides.js css/style.css tools/check.mjs
git commit -m "feat: slide intro poin A dan B"
```

### Task 5: Intro C, D, E

- [ ] **Step 1: Uji** — perluas `checkIntro` ke index `[9, 12, 15]` dan ubah `>= 17` → `>= 20`.
- [ ] **Step 2: Jalankan, gagal** (slide 9 belum intro).
- [ ] **Step 3: Implementasi** — sisipkan intro C/D/E memakai `intro()` dan teks §5.2.
- [ ] **Step 4: Jalankan, lulus.**
- [ ] **Step 5: Commit** — `git commit -m "feat: slide intro poin C, D, E"`

### Task 6: Intro F, G, total 22

- [ ] **Step 1: Uji** — loop penuh 7 intro, `SLIDES.length === 22`; cek urutan id: `["cover","map","intro-a","a-konsep","a-demo","intro-b","b-entitas","b-kolom","intro-c","c-atribut","c-alamat","intro-d","d-relasi","d-fk","intro-e","e-weak","intro-f","f-multivalue","intro-g","g-langkah","g-skema","closing"]`.
- [ ] **Step 2: Jalankan, gagal.**
- [ ] **Step 3: Implementasi** — intro F dan G; perbarui README tabel slide. Perbarui semua uji v1 yang membaca hash angka tetap (`#/9`, `#/10`, `#/11`, `#/12`, `#/13`, `#/14`, `#/15`) ke index baru: d-relasi 13, d-fk 14, e-weak 16, f-multivalue 18, g-langkah 20, g-skema 21, closing 22.
- [ ] **Step 4: Jalankan, lulus.**
- [ ] **Step 5: Commit** — `git commit -m "feat: slide intro poin F, G dan total 22 slide"`

---

### Task 7: QA semua slide × semua tingkat font

**Files:**
- Modify: `tools/check.mjs`, `README.md`

**Interfaces:**
- Consumes: Task 1–6.

- [ ] **Step 1: Uji** — ubah `checkAllSlides` agar berjalan untuk `DECK.fs` 0..4 (melalui `DECK.setFont`), mencatat tingkat teratas yang lulus, dan assert semua tingkat lulus. Tambah uji "tooltip di 150% tetap dalam stage" untuk tiap hotspot ERD dan tiga node alamat.
- [ ] **Step 2: Jalankan.** Bila ada gagal di 150%: padatkan slide bermasalah (bukan mengecilkan font), atau turunkan `FS` maksimum ke 130% dan catat di README + spec.
- [ ] **Step 3: README** — tambah baris kontrol `+`/`-`/`0`, A−/A+, tabel slide 22, catatan tooltip.
- [ ] **Step 4: Jalankan, lulus.**
- [ ] **Step 5: Commit** — `git commit -m "test: QA 22 slide di 5 tingkat ukuran teks"`

---

### Task 8: Sinkron ke `materi-mapping-erd` (tanpa quiz)

**Files:**
- Modify (repo `/home/jawaa/materi-mapping-erd`): `js/content.js`, `js/app.js`, `css/style.css`, `README.md`/`PRODUCT.md` bila ada.
- Create (repo materi): `tools/check.mjs` (repo materi belum punya harness; buat minimal yang mengecek tiap poin: blok "APA ITU" tampil, hotspot membuka `#tip`, quiz tidak tampil, tidak overflow).

- [ ] **Step 1: Uji** — tambah pengecekan: tiap poin menampilkan blok "APA ITU" (teks sama dengan intro deck), hotspot diagram membuka card melayang, quiz tidak tampil (`.quiz`/`CEK PAHAM` tidak ada di DOM atau `hidden`).
- [ ] **Step 2: Jalankan, gagal.**
- [ ] **Step 3: Implementasi** — salin literal teks §5.2 ke `content.js` per poin; pakai komponen tip yang sama (CSS + JS minimal) atau `renderLevel` membungkus `data-info` jadi card melayang; hapus pemanggilan quiz di `levelHTML`.
- [ ] **Step 4: Jalankan, lulus + live check.**
- [ ] **Step 5: Commit & push** di repo materi.

---

### Task 9: Deploy dan verifikasi live deck

- [ ] **Step 1:** merge `main`, push, tunggu Pages `built`.
- [ ] **Step 2:** Playwright live: 22 slide, `→`, reload `#/15` → `15 / 22`, 0 request ≥400, klik hotspot → `#tip` tampil, tombol A+ → `--fs` berubah.
- [ ] **Step 3:** README URL live sudah benar; catat hasil di ledger.
