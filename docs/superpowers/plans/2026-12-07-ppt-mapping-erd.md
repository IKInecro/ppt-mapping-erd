# PPT Mapping ERD Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deck presentasi web 15 slide untuk materi Mapping ERD, tampil penuh satu layar, kontrol keyboard, visual neo-brutalis identik dengan `materi-mapping-erd`.

**Architecture:** Satu halaman statis tanpa build. `js/slides.js` memegang data semua slide, `js/app.js` merender satu slide aktif ke stage 1920×1080 yang di-scale ke viewport, menangani step reveal, hash, keyboard, dan SFX. `css/style.css` memuat token dan arketipe layout.

**Tech Stack:** HTML, CSS, JavaScript ES5-friendly (script klasik, tanpa modul), Playwright untuk uji dev, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-07-ppt-mapping-erd-design.md`

## Global Constraints

- Stage tetap 1920×1080, `scale = min(vw/1920, vh/1080)`, body tanpa scroll.
- Tanpa dependency runtime, tanpa build step, font lokal.
- Token: paper `#FAFAFA`, ink `#111111`, muted `#555555`, surface `#FFFFFF`; aksen `#FACC15`, `#FF4D8D`, `#0038FF`, `#22C55E`, `#FF5500`; border `3px solid #111111`; shadow `8px 8px 0`, `6px 6px 0`, `4px 4px 0`; radius 0.
- Font: VCR OSD Mono, Oswald, Space Grotesk, JetBrains Mono (file woff2 dari `../materi-mapping-erd/assets/fonts/`).
- Nama kelompok `mpruy`; institusi `MNC University`; dosen `Elfina Maulid, S.Pd., M.Kom.`
- Kontrol: `→`/`Space`/`Enter` maju, `←` mundur, `Home`/`End`, `F` fullscreen, `S` SFX, `?` bantuan, `Esc` tutup overlay.
- SFX default ON, tersimpan di `localStorage["ppt.sfx"]`.
- Bahasa UI dan isi: Indonesia. Istilah teknis (primary key, foreign key, atomic) tetap.
- Desktop saja (1920×1080 turun ke 1280×720); tidak ada layout mobile.
- Identitas git repo sudah diset lokal (`IKInecro <IKInecro@users.noreply.github.com>`); commit biasa cukup.
- `tools/` masuk repo (dipakai untuk revisi); `.gitignore` hanya `node_modules/`.

## Review Focus

- Maju dari slide terakhir: harus tetap di slide 15, tidak blank, tidak error.
- Hash tidak valid (`#/99`, `#/abc`): clamp ke slide terakhir/pertama, bukan layar kosong.
- Reveal step tidak boleh menggeser layout: ruang elemen dipesan sejak awal (`visibility`, bukan `display`).
- `Space`/`Enter` saat fokus di hotspot diagram atau tombol toggle: harus mengaktifkan demo itu, bukan ikut maju slide.
- `localStorage` diblokir (mode privat): deck tetap jalan, SFX default ON, tidak ada exception.

---

### Task 1: Fondasi halaman, stage scaling, harness uji

**Files:**
- Create: `index.html`, `css/style.css`, `js/slides.js`, `js/app.js`, `tools/check.mjs`, `README.md`
- Modify: `.gitignore`
- Copy: `assets/fonts/*.woff2` dari `../materi-mapping-erd/assets/fonts/`

**Interfaces:**
- Consumes: tidak ada.
- Produces: `window.SLIDES` array; elemen `#stage`, `#slide`, `#slideNo`, `#barFill`, `#live`; helper uji `openDeck(page)`, `press(page, key)`, `assertNoOverflow(page, viewport)`; `play(name)` no-op sampai Task 11.

- [ ] **Step 1: Tulis harness uji yang gagal**

`tools/check.mjs`: pakai `createRequire(import.meta.url)`, coba `require("playwright")`, fallback `process.env.PLAYWRIGHT_PATH || "/home/jawaa/flow-app/node_modules/playwright"`. Buka `file://` + `index.html`. Untuk tiap viewport `[1920×1080, 1440×900, 1280×720]`:

```js
assert.equal(await page.locator("#stage").count(), 1);
const box = await page.locator("#stage").boundingBox();
assert.ok(box.width <= vw + 1 && box.height <= vh + 1, "stage muat viewport");
assert.ok(Math.abs(box.width / box.height - 16 / 9) < 0.01, "rasio 16:9");
assert.equal(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight), true);
assert.match(await page.textContent("#slideNo"), /^01\s*\/\s*\d+$/);
```

- [ ] **Step 2: Jalankan dan pastikan gagal**

Run: `node tools/check.mjs`
Expected: FAIL, `index.html` tidak ada / `#stage` tidak ditemukan.

- [ ] **Step 3: Buat shell, token, dan scaling minimal**

`index.html`: `#viewport` berisi `#stage` (1920×1080), di dalamnya `<header class="chrome">`, `<main id="slide">`, `<footer class="bar">` dengan `#slideNo`, `#barFill`; `#live` `aria-live="polite"`.

`css/style.css`: `@font-face` lokal, token dari Global Constraints, `html,body{margin:0;height:100%;overflow:hidden;background:#111}`, `#stage{width:1920px;height:1080px;transform-origin:top left;position:absolute;background:var(--paper)}`.

`js/slides.js`: dua slide placeholder, slide kedua `steps: 3`, body berisi `<p data-step="1">satu</p>` dst.

`.gitignore`: hapus baris `tools/`.

`js/app.js`: hitung `scale` di `resize`, set `transform: scale(s)` dan posisi tengah lewat `left/top`; render slide pertama (judul saja) ke `#slide`; isi `#slideNo` `01 / 02`.

`README.md`: satu paragraf tujuan + cara buka lokal + layar target.

- [ ] **Step 4: Jalankan uji sampai lulus**

Run: `node tools/check.mjs`
Expected: `ok 3 viewports` dan exit 0.

- [ ] **Step 5: Commit**

```bash
git add index.html css/style.css js/slides.js js/app.js tools/check.mjs README.md assets/fonts
git commit -m "feat: fondasi deck, stage 16:9, harness uji"
```

---

### Task 2: Router slide, hash, keyboard, progress

**Files:**
- Modify: `js/app.js`, `js/slides.js` (placeholder tetap), `tools/check.mjs`

**Interfaces:**
- Consumes: `window.SLIDES`, `#slide`, `#slideNo`, `#barFill`.
- Produces: `window.DECK = { index, go(i), next(), prev() }`; hash `#/n` (1-based); `document.body.dataset.slide` = id slide aktif; fungsi internal `render(i)`.

- [ ] **Step 1: Tambah uji navigasi yang gagal**

```js
const total = await page.evaluate(() => SLIDES.length);
assert.equal(await page.evaluate(() => location.hash), "#/1");
await press(page, "ArrowRight");
assert.equal(await page.evaluate(() => location.hash), "#/2");
await page.goto(url + "#/" + total);         // slide terakhir
await press(page, "ArrowRight");             // tidak boleh pindah
assert.equal(await page.evaluate(() => location.hash), "#/" + total);
await press(page, "ArrowLeft");
assert.equal(await page.evaluate(() => location.hash), "#/" + (total - 1));
await page.goto(url + "#/99");               // hash tidak valid
assert.equal(await page.evaluate(() => location.hash), "#/" + total);
assert.match(await page.textContent("#slideNo"), new RegExp("^" + String(total).padStart(2, "0") + "\\s*\\/\\s*" + String(total).padStart(2, "0") + "$"));
```

Juga: `#barFill` width `50%` di slide 1, `100%` di slide 2, reload mempertahankan `#/2`.

- [ ] **Step 2: Jalankan dan pastikan gagal**

Run: `node tools/check.mjs`
Expected: FAIL pada assertion hash pertama.

- [ ] **Step 3: Implementasi router**

`render(i)`: clamp `0 <= i < SLIDES.length`, set `DECK.index`, isi `#slide.innerHTML` dari slide, `#slideNo` `String(i+1).padStart(2,"0") + " / " + total`, `#barFill.style.width = ((i+1)/total*100)+"%"`, `body.dataset.slide = slide.id`, `location.hash = "#/" + (i+1)`, announce `#live` = `"Slide " + (i+1) + " dari " + total + ": " + slide.title`.

`next()`/`prev()` panggil `render(index ± 1)` (step menyusul di Task 3). Listener: `hashchange` membaca `parseInt(hash.slice(2))`, invalid → index terakhir, `0`/NaN → 0. Keyboard `ArrowRight`, `Space`, `Enter`, `PageDown` → `next()`; `ArrowLeft`, `PageUp` → `prev()`; `Home`/`End`. `preventDefault()` untuk Space agar tidak scroll.

- [ ] **Step 4: Jalankan uji sampai lulus**

Run: `node tools/check.mjs`
Expected: exit 0.

- [ ] **Step 5: Commit**

```bash
git add js/app.js tools/check.mjs
git commit -m "feat: navigasi slide, hash, keyboard, progress"
```

---

### Task 3: Step reveal dan navigasi bertahap

**Files:**
- Modify: `js/app.js`, `tools/check.mjs`, `js/slides.js` (placeholder body), `css/style.css`

**Interfaces:**
- Consumes: `DECK`, `render(i)`, `Slide.steps`, elemen `[data-step]`.
- Produces: `DECK.step`; `next()` membuka step lalu pindah slide; `prev()` menutup step lalu pindah slide; kelas `.is-hidden` (`visibility:hidden;opacity:0`), bukan `display:none`.

- [ ] **Step 1: Tulis uji step yang gagal**

Baca `const steps = await page.evaluate(() => SLIDES[1].steps)`; dari slide 1 tekan `→` sekali → `#/2`, `DECK.step === 0`; elemen `[data-step="1"]` punya class `is-hidden`; tinggi `#slide` sebelum/sesudah sama (selisih < 2px). Tekan `→` `steps` kali → semua `[data-step]` tidak `is-hidden`. Tekan `→` lagi → `#/1`. Dari slide 2 tekan `←` langsung → `#/1`.

- [ ] **Step 2: Jalankan dan pastikan gagal**

Run: `node tools/check.mjs`
Expected: FAIL `DECK.step` undefined.

- [ ] **Step 3: Implementasi**

`render(i)` set `DECK.step = 0`, lalu `applyStep()`: elemen `[data-step]` dengan `Number(dataset.step) <= DECK.step` tampil, sisanya `.is-hidden`. `next()`: `DECK.step < slide.steps ? (DECK.step++, applyStep()) : render(index+1)`. `prev()`: `DECK.step > 0 ? (DECK.step--, applyStep()) : render(index-1)` — saat masuk slide dari kanan lewat `prev`, set `DECK.step = slide.steps` supaya semua terbuka. Hashchange render reset step 0.

CSS: `.is-hidden{visibility:hidden;opacity:0}` dan `[data-step]{transition:opacity .18s var(--ease), transform .18s var(--ease)}`; `@media (prefers-reduced-motion: reduce){ [data-step]{transition:none} }`.

- [ ] **Step 4: Jalankan sampai lulus**

Run: `node tools/check.mjs`
Expected: exit 0.

- [ ] **Step 5: Commit**

```bash
git add js/app.js css/style.css tools/check.mjs
git commit -m "feat: reveal step bertahap tanpa layout shift"
```

---

### Task 4: Chrome deck, cover, dan peta 7 poin

**Files:**
- Modify: `js/slides.js`, `css/style.css`, `tools/check.mjs`, `js/app.js` (total slide otomatis)

**Interfaces:**
- Consumes: render/step engine.
- Produces: slide `cover` dan `map`; komponen `.chrome`, `.slide-label`, `.slide-title`, `.slide-lead`, `.map-grid`, `.map-card`, `.bar`, `.step-dots`; `accent` → variabel CSS `--accent` per slide.

- [ ] **Step 1: Uji slide 1–2**

Pada tahap ini `SLIDES.length === 2`. Uji: slide 1 memuat `MAPPING ERD`, `mpruy`, `MNC University`; slide 2 punya 7 `.map-card`, kode A–G lengkap, tiap kartu punya `.map-sub` dan `.map-schema`; step slide 2 = 7; tidak ada overflow di 3 viewport; kontras teks kartu G (di atas hijau) memakai ink gelap.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `node tools/check.mjs`
Expected: FAIL jumlah `.map-card`.

- [ ] **Step 3: Implementasi**

`slides.js`: ganti placeholder dengan slide cover (steps 2) dan map (steps 7). Cover: label `BASIS DATA · P5`, judul dua baris `MAPPING` + `ERD` (ERD di blok kuning), lead "Dari ERD ke tabel yang bisa di-query", meta kelompok/institusi/dosen, petunjuk `→`. Map: grid 7 kartu (4+3), tiap kartu kode, judul, sub, contoh skema mono; kartu G wide hijau.

CSS: chrome atas (kode, judul deck, tombol fullscreen/SFX/bantuan nanti), label kotak, judul Oswald 96px, lead 30px; `.map-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}` kartu `border:3px`, shadow keras, kode kotak aksen; `.bar` bawah dengan progress.

`app.js`: set `#stage.style.setProperty("--accent", ...)` dari `slide.accent`; total dibaca dari `SLIDES.length`; render `step-dots` sesuai `slide.steps` (titik kecil, aktif = aksen).

- [ ] **Step 4: Jalankan, lulus, cek visual**

Run: `node tools/check.mjs` → exit 0.
Screenshot 1920×1080 slide 1–2 ke `/tmp/opencode/ppt/` dan lihat: tidak ada teks kepotong, shadow tidak terpotong stage.

- [ ] **Step 5: Commit**

```bash
git add js/slides.js css/style.css js/app.js tools/check.mjs
git commit -m "feat: cover dan peta 7 poin"
```

---

### Task 5: Poin A — konsep dasar + demo ERD

**Files:**
- Modify: `js/slides.js`, `css/style.css`, `tools/check.mjs`

**Interfaces:**
- Consumes: render/step, `SLIDES`.
- Produces: slide `a-konsep` (split), `a-demo` (demo); konstanta `ERD_CHEN` (string SVG); markup hotspot `<button class="hot" data-info="...">` di dalam `.diagram`, caption `[data-demo-cap]`, panel `.terminal`.

- [ ] **Step 1: Uji slide A**

Assert `SLIDES.length === 4` (tahap ini); slide 3 memuat tabel "ERD" vs "Tabel" dengan 4 baris; slide 4 punya `.hot` ≥ 14, `#/4` klik `.hot[data-info*="Alamat"]` mengubah `[data-demo-cap]` memuat "komposit"; caption bukan teks awal; step slide 3 = 3, slide 4 = 3; fokus ke `.hot` lalu tekan `Space` → caption berubah dan `DECK.index` tidak berubah; tidak overflow.

- [ ] **Step 2: Jalankan, gagal**

Run: `node tools/check.mjs`
Expected: FAIL `SLIDES.length`.

- [ ] **Step 3: Implementasi**

Slides: konsep (hook, 4 chip, tabel 4 baris) dan demo. SVG ERD disalin dari `../materi-mapping-erd/js/content.js` (`ERD_CHEN`): NIM (PK), Nama, Tanggal_Lahir, Alamat → No_Telp/Jalan/Kota/Kode_Pos; MATA_KULIAH Kode_MK (PK), NamaMK, SKS; N:M Mengambil. Hotspot jadi `<button>` dengan `aria-label`, bukan `<rect role="button">`. Caption awal "Klik kotak atau elips buat lihat perannya." Panel skema 3 tabel di kanan.

CSS: `.split{display:grid;grid-template-columns:1fr 1fr;gap:48px}`, `.chip`, `.table-brutal`, `.terminal` (latar ink, teks paper, mono), `.hot` (`fill:transparent;cursor:pointer` + focus ring). `app.js`: delegasi klik `[data-info]` → isi `[data-demo-cap]` di slide yang sama, `aria-live="polite"`; hotspot adalah `<button>` dan `keydown` Space/Enter di dalamnya tidak boleh memicu navigasi slide.

- [ ] **Step 4: Jalankan, lulus, screenshot**

Run: `node tools/check.mjs` → exit 0. Screenshot slide 3–4, pastikan diagram terbaca dan caption berubah.

- [ ] **Step 5: Commit**

```bash
git add js/slides.js css/style.css js/app.js tools/check.mjs
git commit -m "feat: poin A konsep dasar dan demo ERD"
```

---

### Task 6: Poin B — entitas dan atribut jadi kolom

**Files:** Modify `js/slides.js`, `css/style.css`, `tools/check.mjs`

**Interfaces:** Consumes engine + komponen Task 4–5. Produces slide `b-entitas` (split), `b-kolom` (beforeafter); komponen `.ba-grid`, `.ba-side`, `.ba-badge`.

- [ ] **Step 1: Uji slide B**

Pada tahap ini `SLIDES.length === 6`. Slide 5 memuat `primary key`, tabel 4 langkah, skema `mahasiswa` dengan `tanggal_lahir`; slide 6 punya dua sisi `sebelum`/`sesudah`, memuat `jalan`, `kota`, `kode_pos`; step 3/3; overflow bersih.

- [ ] **Step 2: Jalankan, gagal** — `node tools/check.mjs`

- [ ] **Step 3: Implementasi**

Slide 5: hook "Satu entitas kuat jadi satu tabel…", tabel 4 langkah, kotak penekanan PK, terminal skema `mahasiswa` (tipe data). Slide 6: before/after — kiri elips atribut/daftar lama, kanan kolom hasil; badge merah "sebelum" / hijau "sesudah"; catatan "FK menyusul, itu urutan kerja".

CSS beforeafter: dua panel berdampingan dengan panah besar di tengah; badge mono uppercase.

- [ ] **Step 4: Jalankan, lulus, screenshot** — slide 5–6.

- [ ] **Step 5: Commit**

```bash
git add js/slides.js css/style.css tools/check.mjs
git commit -m "feat: poin B entitas dan konversi atribut"
```

---

### Task 7: Poin C — empat jenis atribut + demo alamat

**Files:** Modify `js/slides.js`, `css/style.css`, `tools/check.mjs`

**Interfaces:** Produces slide `c-atribut` (grid4), `c-alamat` (demo); komponen `.attr-grid`, `.attr-card`, hotspot komponen `[data-info]` dan panel `[data-part="jalan"]` dst.

- [ ] **Step 1: Uji slide C**

Pada tahap ini `SLIDES.length === 8`. Slide 7 punya 4 `.attr-card` (Sederhana, Komposit, Multivalue, Turunan) + tabel perlakuan; slide 8 klik hotspot `Jalan` → panel/komponen Jalan aktif dan caption memuat "kolom jalan"; step 2/2; overflow bersih.

- [ ] **Step 2: Jalankan, gagal** — `node tools/check.mjs`

- [ ] **Step 3: Implementasi**

Slide 7: 4 kartu dengan ikon SVG sederhana (bisa dari `../materi-mapping-erd/js/content.js` `ATTR_ICONS`), tabel 4 baris. Slide 8: diagram Alamat bercabang 3, tiap cabang hotspot; kanan terminal skema sebelum (`alamat`) dan sesudah (`jalan, kota, kode_pos`).

CSS grid4: 2×2 kartu besar, ikon 48px, judul Oswald; `.attr-card` border + shadow; slide 8 pakai `.split` + `.terminal`.

- [ ] **Step 4: Jalankan, lulus, screenshot** — slide 7–8, cek tap/keyboard hotspot.

- [ ] **Step 5: Commit**

```bash
git add js/slides.js css/style.css js/app.js tools/check.mjs
git commit -m "feat: poin C jenis atribut dan demo alamat"
```

---

### Task 8: Poin D — kardinalitas + toggle FK

**Files:** Modify `js/slides.js`, `css/style.css`, `js/app.js`, `tools/check.mjs`

**Interfaces:** Produces slide `d-relasi` (split), `d-fk` (demo toggle); tombol `.toggle-btn[data-toggle="wrong|right"]` dengan `aria-pressed`, panel `[data-toggle-panel="wrong|right"]`.

- [ ] **Step 1: Uji slide D**

Pada tahap ini `SLIDES.length === 10`. Slide 9 memuat `1 : 1`, `1 : N`, `N : M` + tabel aturan; slide 10 awalnya panel `wrong` tampil; klik tombol `right` → panel `right` tampil, `wrong` tersembunyi, `aria-pressed` benar; fokus tombol lalu `Space` → panel berubah, `DECK.index` tetap; step 3/3; overflow bersih.

- [ ] **Step 2: Jalankan, gagal** — `node tools/check.mjs`

- [ ] **Step 3: Implementasi**

Slide 9: tiga baris kartu kardinalitas + tabel aturan. Slide 10: toggle salah/benar penempatan FK di contoh `dosen wali → mahasiswa`, catatan atribut relasi `nilai` ikut tabel jembatan, terminal skema N:M.

`app.js`: delegasi klik `.toggle-btn` → set `aria-pressed`, tampilkan panel sesuai nilai; `keydown` Space/Enter pada tombol tidak memicu navigasi slide.

- [ ] **Step 4: Jalankan, lulus, screenshot** — slide 9–10.

- [ ] **Step 5: Commit**

```bash
git add js/slides.js css/style.css js/app.js tools/check.mjs
git commit -m "feat: poin D kardinalitas dan toggle FK"
```

---

### Task 9: Poin E dan F — weak entity, multivalue

**Files:** Modify `js/slides.js`, `css/style.css`, `tools/check.mjs`

**Interfaces:** Produces slide `e-weak` (split), `f-multivalue` (demo toggle); memakai hotspot + toggle dari Task 5/8.

- [ ] **Step 1: Uji slide E–F**

Pada tahap ini `SLIDES.length === 12`. Slide 11 memuat `Tanpa PK mandiri`, `(nim, kode_mk)`, diagram weak entity (garis ganda); slide 12 toggle `sebelum` menampilkan `0812, 0813` dalam satu sel, toggle `sesudah` menampilkan tabel `telepon(nim, nomor)`, caption/panel menyebut 1NF; step 3/3; overflow bersih.

- [ ] **Step 2: Jalankan, gagal** — `node tools/check.mjs`

- [ ] **Step 3: Implementasi**

Slide 11: SVG weak entity (dari `WEAK_CHEN` di repo materi) + 4 ciri + skema `nilai`. Slide 12: dua tabel sebelum/sesudah dengan toggle, callout oranye "melanggar 1NF", terminal skema benar.

CSS: callout oranye, tabel sel merah (`.bad-cell`) untuk nilai ganda; panel toggle pakai grid yang sama supaya tinggi tidak melompat.

- [ ] **Step 4: Jalankan, lulus, screenshot** — slide 11–12.

- [ ] **Step 5: Commit**

```bash
git add js/slides.js css/style.css tools/check.mjs
git commit -m "feat: poin E dan F weak entity dan multivalue"
```

---

### Task 10: Poin G, skema akhir, penutup

**Files:** Modify `js/slides.js`, `css/style.css`, `tools/check.mjs`

**Interfaces:** Produces slide `g-langkah` (steps), `g-skema` (terminal), `closing`; total `SLIDES.length === 15`.

- [ ] **Step 1: Uji slide G + total**

`SLIDES.length === 15`. Slide 13 punya 5 `.flow-step`; step 5/5; slide 14 memuat `mahasiswa`, `mata_kuliah`, `mengambil` + tabel contekan 7 baris; slide 15 memuat `atomic`, `identitas`, `mpruy`, tautan `https://ikinecro.github.io/materi-mapping-erd/`; maju dari slide 15 tetap di slide 15; overflow bersih di 3 viewport.

- [ ] **Step 2: Jalankan, gagal** — `node tools/check.mjs`

- [ ] **Step 3: Implementasi**

Slide 13: 5 langkah vertikal dengan nomor besar, reveal satu-satu, mono sub. Slide 14: terminal skema 3 tabel + tabel contekan `Komponen ERD → Jadi`. Slide 15: 3 aturan besar, credit lengkap, tombol/tautan ke versi materi, `MAPPING ERD` besar.

CSS steps: nomor 64px Oswald, garis sambung; terminal scrollbar tidak muncul; closing grid 3 kolom.

- [ ] **Step 4: Jalankan, lulus, screenshot** — slide 13–15.

- [ ] **Step 5: Commit**

```bash
git add js/slides.js css/style.css tools/check.mjs
git commit -m "feat: poin G, skema akhir, penutup"
```

---

### Task 11: SFX, fullscreen, overlay bantuan

**Files:** Copy `assets/sfx/{klik,batal,buka}.wav` dari repo materi; Modify `js/app.js`, `css/style.css`, `index.html`, `js/slides.js` (tombol chrome), `tools/check.mjs`

**Interfaces:** Produces `play(name)`; `#btnFull`, `#btnSfx`, `#btnHelp`; overlay `#help`; `localStorage["ppt.sfx"]`.

- [ ] **Step 1: Uji kontrol**

`#btnSfx` awalnya `aria-pressed="true"`; klik → `aria-pressed="false"` + `localStorage.ppt.sfx === "off"`; reload → tetap off. `S` mengubah status. `?` membuka `#help`, `Esc` menutup dan fokus kembali ke `#btnHelp`. `F` memanggil `requestFullscreen` (stub di headless: assert tidak throw). Stub `localStorage.setItem` agar throw, lalu klik SFX: deck tetap jalan tanpa exception (assert tidak ada `pageerror`).

- [ ] **Step 2: Jalankan, gagal** — `node tools/check.mjs`

- [ ] **Step 3: Implementasi**

`play(name)`: jika SFX off, return; `new Audio(...)`, volume 0.35, `catch(() => {})`. Tombol SFX menampilkan `SFX ON`/`SFX OFF` + kotak kuning/abu. Fullscreen dengan fallback diam. Overlay bantuan berisi daftar shortcut, tombol tutup.

CSS: chrome actions tombol 56px, fokus ring 3px offset 3px; overlay paper + border + shadow, di atas stage.

- [ ] **Step 4: Jalankan, lulus** — `node tools/check.mjs` exit 0.

- [ ] **Step 5: Commit**

```bash
git add js/app.js js/slides.js css/style.css index.html tools/check.mjs assets/sfx
git commit -m "feat: SFX, fullscreen, overlay bantuan"
```

---

### Task 12: Sapuan QA, README, deploy

**Files:** Modify `tools/check.mjs`, `README.md`; Create `.nojekyll`

**Interfaces:** Consumes semua.

- [ ] **Step 1: Uji menyeluruh**

Iterasi semua `SLIDES`: untuk tiap viewport dan tiap step maksimum, assert:
- tidak ada elemen dengan `rect.right > stage.right + 1`, `rect.bottom > stage.bottom + 1`, atau `rect.left < stage.left - 1`;
- `#stage.scrollHeight <= 1080` dan `scrollWidth <= 1920`;
- tidak ada teks dengan `scrollWidth > clientWidth + 1` (kecuali `.terminal` yang memang wrap);
- jumlah `.step-dot` = `slide.steps`.

- [ ] **Step 2: Jalankan, perbaiki yang gagal**

Run: `node tools/check.mjs`
Expected: exit 0. Jika ada overflow, pangkas konten atau perbesar area, jangan mengecilkan font di bawah 18px untuk isi.

- [ ] **Step 3: Screenshot semua slide**

Screenshot 15 slide di 1920×1080 ke `/tmp/opencode/ppt/`; baca semuanya; perbaiki teks kepotong, diagram bertumpuk, kontras rendah.

- [ ] **Step 4: README final**

Isi: tujuan, URL live, cara jalan lokal (`python3 -m http.server`), kontrol keyboard, cara revisi (`js/slides.js`), catatan sinkronisasi dengan `materi-mapping-erd`.

- [ ] **Step 5: Repo + Pages**

```bash
gh repo create IKInecro/ppt-mapping-erd --public --source . --remote origin --push
printf '{"source":{"branch":"main","path":"/"}}' | gh api -X POST repos/IKInecro/ppt-mapping-erd/pages --input -
```

Expected: `gh api repos/IKInecro/ppt-mapping-erd/pages` → `status: built`, `html_url: https://ikinecro.github.io/ppt-mapping-erd/`.

- [ ] **Step 6: Verifikasi live**

Buka URL live dengan Playwright: 15 slide, `→` jalan, hash restore, tidak ada request 404 (cek `page.on("response")` status ≥ 400).

- [ ] **Step 7: Commit**

```bash
git add README.md tools/check.mjs .nojekyll
git commit -m "chore: QA seluruh slide dan dokumentasi"
git push
```
