# PPT Mapping ERD — Desain

Tanggal: 7 Desember 2026
Status: menunggu review

## 1. Tujuan

Versi presentasi dari materi `materi-mapping-erd`: deck web interaktif untuk
presentasi live di proyektor. Satu slide = satu layar penuh, tanpa scroll.
Materi dan gaya visual harus terasa satu keluarga dengan versi materi
(mobile), bukan deck generik.

Pengguna: pemateri (pemilik) di depan kelas, mengendalikan slide dengan
keyboard. Audiens menonton layar.

Kriteria sukses:

- Tujuh poin A–G tersampaikan dalam satu sesi presentasi.
- Seluruh kontrol jalan pakai keyboard; mouse hanya untuk demo.
- Tidak ada scroll, tidak ada teks terpotong, proporsi sama di 1920×1080
  sampai 1280×720.
- Revisi slide (teks, urutan, tambah/hapus) cukup menyentuh satu file data.
- Visual tidak lebih sederhana dari versi materi: border 3px, shadow keras,
  aksen A–G, panel terminal, tabel, diagram.

## 2. Bukan cakupan

- Layout mobile / tablet. Fokus desktop; halaman tetap di-scale di layar kecil
  tapi tidak dioptimalkan.
- Export PDF / print stylesheet.
- CMS atau editor slide in-browser.
- Dark mode. Presentasi ruangan memakai latar terang; token gelap tidak dibawa
  dulu (bisa ditambah belakangan sebagai revisi).
- Kuis interaktif, polling, atau penyimpanan progres. Deck bukan materi
  belajar mandiri; progres tidak disimpan.

## 3. Keputusan yang sudah disetujui

- Pendekatan: HTML/CSS/JS polos, tanpa dependency, tanpa build step.
- Stage tetap 16:9 (1920×1080) di-scale `transform` ke viewport.
- Reveal bertahap lewat keyboard + dua demo interaktif.
- SFX aktif secara default, bisa dimatikan.
- Nama kelompok: `mpruy`.

## 4. Daftar slide

Jumlah mengikuti bobot materi (±15 slide). Urutan ini yang dibangun; revisi
boleh menambah/menghapus slide tanpa mengubah mesin.

| # | Layout | Isi | Step |
|---|--------|-----|------|
| 1 | cover | MAPPING ERD, `BASIS DATA · P5`, Kelompok mpruy, MNC University, petunjuk "tekan →" | 2 |
| 2 | map | Peta 7 poin: kartu A–G berisi kode, judul, sub, contoh skema satu baris | 7 |
| 3 | split | **A — Konsep dasar**: hook "ERD itu gambar kerja…", 4 chip, tabel ERD vs Tabel | 3 |
| 4 | demo | **A — Demo ERD**: diagram Chen lengkap (hotspot), caption info, panel skema hasil | 3 |
| 5 | split | **B — Entitas**: hook, 4 langkah konversi (tabel), penanda PK, skema `mahasiswa` | 3 |
| 6 | beforeafter | **B — Atribut jadi kolom**: visual entitas→tabel, sebelum/sesudah | 3 |
| 7 | grid4 | **C — Atribut**: 4 kartu jenis atribut, tabel perlakuan | 3 |
| 8 | demo | **C — Alamat komposit**: klik per komponen (Alamat → Jalan/Kota/Kode_Pos) + skema | 2 |
| 9 | split | **D — Relasi**: 3 kartu kardinalitas (1:1, 1:N, N:M), tabel aturan | 3 |
| 10 | demo | **D — FK di sisi benar**: toggle salah/benar penempatan FK, skema N:M | 3 |
| 11 | split | **E — Weak entity**: diagram weak entity, ciri, PK gabungan | 3 |
| 12 | demo | **F — Multivalue**: toggle satu kolom vs tabel `telepon`, catatan 1NF | 3 |
| 13 | steps | **G — Sintesis**: 5 langkah urutan, reveal satu per satu | 5 |
| 14 | terminal | **G — Skema akhir**: skema lengkap 3 tabel + contekan komponen→hasil | 2 |
| 15 | closing | 3 aturan kunci, credit, tautan ke versi materi | 2 |

Step = jumlah penekanan maju sebelum pindah slide. Slide tanpa step
langsung pindah. Demo (hotspot/toggle) tidak dihitung step dan bisa dimainkan
kapan saja selama slide aktif.

## 5. Model interaksi

State: `slideIndex`, `stepIndex`.

- `→`, `Space`, `Enter`, klik kanan layar: `stepIndex++`; jika sudah maksimum,
  pindah ke slide berikutnya dengan `stepIndex = 0`.
- `←`, klik kiri layar: `stepIndex--`; jika sudah 0, pindah ke slide
  sebelumnya dengan `stepIndex = maksimum` (semua bagian terbuka).
- `Home` / `End`: slide pertama / terakhir.
- `F`: fullscreen. `S`: SFX on/off. `?`: overlay daftar shortcut. `Esc`:
  tutup overlay.
- Hash `#/7` menyimpan nomor slide; refresh mengembalikan slide yang sama,
  step dimulai dari 0.
- Progress bar bawah + nomor slide `07 / 15`. Indikator step kecil (titik)
  hanya muncul jika slide punya step.
- Tombol prev/next di layar tetap ada untuk mouse; aria-label jelas.
- Elemen `data-step="n"` disembunyikan sampai `stepIndex >= n`. Elemen tanpa
  `data-step` selalu tampil. Reveal tidak mengubah layout: ruang elemen
  dipesan sejak awal supaya tidak ada teks melompat.
- Fokus keyboard tidak dikunci; overlay `?` mengembalikan fokus ke tombol
  penutup.

## 6. Sistem visual

Token dan font sama dengan `materi-mapping-erd`:

- Paper `#FAFAFA`, ink `#111111`, muted `#555555`, surface `#FFFFFF`.
- Aksen: kuning `#FACC15` (aksi/A/D), pink `#FF4D8D` (C), biru `#0038FF`
  (B/E), hijau `#22C55E` (G/hasil), oranye `#FF5500` (F/pelanggaran).
- Border `3px solid ink`, shadow keras `8px 8px 0` / `6px 6px 0` /
  `4px 4px 0`, radius 0.
- Font: VCR OSD Mono (label kecil), Oswald (judul), Space Grotesk (isi),
  JetBrains Mono (skema/terminal).
- Skala tipografi dihitung untuk kanvas 1920×1080, misal judul slide 88–104px,
  lead 30px, isi tabel 22–24px, mono 18–20px, label 14–16px. Tidak memakai
  `clamp` berbasis viewport; skala mengikuti stage, bukan layar.

Arketipe layout: `cover`, `map`, `split`, `grid4`, `demo`, `beforeafter`,
`steps`, `terminal`, `closing`. Tiap arketipe satu komponen CSS; isi slide
tidak menulis layout sendiri.

Kerangka tiap slide: label poin (kotak aksen) + judul + lead pendek di kiri
atas, area isi, footer tipis berisi nomor slide dan progress. Sudut kanan atas
selalu ada kode poin (A–G) bila slide termasuk poin.

Gerak: elemen reveal masuk dengan `rise` 180ms (`translateY(10px)` + opacity),
`prefers-reduced-motion` mematikan animasi. Transisi antar slide hanya ganti
konten, tanpa slide horizontal.

## 7. Arsitektur

```
ppt-mapping-erd/
├── index.html          # shell: stage, chrome, overlay help
├── css/style.css       # token, arketipe layout, komponen
├── js/slides.js        # data slide + potongan visual (SVG, tabel)
├── js/app.js           # router slide/step, scaling, keyboard, SFX
├── assets/fonts/*.woff2
├── assets/sfx/*.wav
└── docs/...
```

- `slides.js` mengekspor `window.SLIDES`, array objek:
  `{ id, layout, accent, kode, title, lead, body, steps }`.
  `body` adalah HTML siap render. Diagram yang dipakai di beberapa slide
  (ERD Chen) didefinisikan sekali sebagai konstanta lalu dirujuk.
- `app.js` merender satu slide aktif ke dalam stage, menghitung `stepIndex`,
  menangani hash, keyboard, fullscreen, SFX. Tidak ada framework, tidak ada
  state global selain objek deck.
- Scaling: stage 1920×1080 absolut; wrapper menghitung
  `scale = min(vw/1920, vh/1080)` dan memusatkan stage. `body` `overflow:hidden`.
- Konten diambil dari `materi-mapping-erd/js/content.js`, diringkas ke bentuk
  presentasi. Satu benang contoh: `mahasiswa`, `mata_kuliah`, `mengambil`.
- SFX memakai file yang sama dengan versi materi (`klik`, `batal`, `buka`);
  volume diturunkan untuk ruangan. Toggle disimpan di `localStorage`
  (`ppt.sfx`), default ON.

## 8. Konten per slide (rincian)

Detail ini yang ditulis di `slides.js`; bukan teks final yang tidak boleh
diubah, tapi batas isi supaya tidak melebar.

1. **Cover** — label `BASIS DATA · P5`, judul besar `MAPPING ERD`, sub
   "Dari ERD ke tabel yang bisa di-query", meta Kelompok mpruy / MNC
   University / Dosen Elfina Maulid, S.Pd., M.Kom. Step: judul → meta.
2. **Peta** — 7 kartu A–G. Kartu: kode, judul, sub, contoh (`mahasiswa(nim PK)`
   dst., dari data materi). Reveal per kartu.
3. **A** — hook, chip, tabel 2 kolom ERD vs Tabel (4 baris), penutup "1 kolom
   = 1 nilai".
4. **A demo** — ERD Chen penuh (NIM PK, Nama, Tanggal_Lahir, Alamat komposit
   No_Telp/Jalan/Kota/Kode_Pos; MATA_KULIAH Kode_MK PK, NamaMK, SKS; N:M
   Mengambil). Hotspot menghasilkan caption. Panel skema hasil 3 tabel.
5. **B** — hook "satu entitas kuat = satu tabel", tabel 4 langkah, penekanan
   PK, skema `mahasiswa` dengan tipe data.
6. **B lanjutan** — before/after: elips atribut → daftar kolom; atribut
   komposit dipecah; catatan "FK menyusul".
7. **C** — 4 kartu (sederhana, komposit, multivalue, turunan) + tabel
   perlakuan; contoh tiap jenis.
8. **C demo** — Alamat dipecah bertahap: Alamat → Jalan → Kota → Kode_Pos;
   bandingkan skema sebelum/sesudah.
9. **D** — tiga baris kardinalitas + tabel aturan (FK + UNIQUE, FK sisi N,
   tabel jembatan).
10. **D demo** — toggle "FK di sisi salah" vs "FK di sisi benar"
    (dosen wali → mahasiswa); atribut relasi `nilai` ikut tabel jembatan;
    skema N:M.
11. **E** — diagram weak entity (garis ganda), 4 ciri, PK `(nim, kode_mk)`,
    skema `nilai`.
12. **F** — toggle `mahasiswa(nim, nama, telepon)` isi "0812, 0813" vs tabel
    `telepon(nim, nomor)`; akibat 1NF; skema benar.
13. **G** — 5 langkah: entitas → atribut → relasi → N:M → cek. Reveal satu
    per satu dengan penjelasan singkat.
14. **G skema** — skema akhir `mahasiswa`, `mata_kuliah`, `mengambil`; tabel
    contekan komponen ERD → hasil.
15. **Closing** — 3 aturan: kolom atomic, baris punya identitas, N:M butuh
    tabel jembatan; credit; tautan `materi-mapping-erd`.

## 9. Aksesibilitas

- Semua kontrol adalah `<button>`; navigasi slide mengumumkan posisi lewat
  `aria-live="polite"`.
- Hotspot diagram punya `role="button"`, `tabindex="0"`, `aria-label`, dan
  bisa diaktifkan dengan Enter/Space. Caption memakai `aria-live`.
- Kontras teks minimal 4.5:1; teks di atas kuning memakai ink gelap.
- `prefers-reduced-motion`: tanpa animasi reveal.
- Overlay bantuan `?` memuat daftar shortcut; bisa ditutup dengan `Esc`.

## 10. Revisi

- Ganti teks / urutan / tambah slide: edit `js/slides.js` saja.
- Layout baru hanya jika bentuk slide benar-benar baru; selain itu pakai
  arketipe yang ada.
- Semua perubahan konten materi (misal nama kelompok, tambahan contoh) harus
  disalin ke `materi-mapping-erd` juga supaya dua versi tidak menyimpang.
  Catat di commit message bila hanya salah satu yang diubah.

## 11. Pengujian

Tanpa framework. Satu skrip Playwright (dev-only, tidak masuk repo produksi
atau masuk `tools/` dan di-gitignore bila perlu) memeriksa:

1. Semua slide bisa dicapai dengan `→`, dan kembali dengan `←`.
2. Jumlah step tiap slide sesuai data; maju dari step terakhir pindah slide.
3. Hash `#/n` merender slide yang benar; refresh mempertahankan slide.
4. Di 1920×1080, 1440×900, 1280×720: stage tidak melebihi viewport, tidak ada
   elemen dengan `getBoundingClientRect()` keluar stage, dan
   `scrollHeight <= stage height`.
5. Setiap slide: `document.activeElement` bukan elemen tersembunyi; caption
   demo berubah setelah hotspot/toggle diklik.
6. Toggle SFX mengubah status dan tersimpan setelah reload.

Pemeriksaan manual: buka fullscreen di proyektor/layar 16:9, baca dari jarak
presentasi, mainkan semua demo.

## 12. Deployment

- GitHub Pages dari branch `main`, root.
- Repo publik `IKInecro/ppt-mapping-erd`.
- URL: `https://ikinecro.github.io/ppt-mapping-erd/`.
- Tanpa build step, jadi push = deploy.

## 13. Risiko

- **Teks kepotong**: dicegah stage tetap + uji overflow per slide; konten
  dipangkas, bukan font dikecilkan di bawah batas baca.
- **Deck menyimpang dari materi**: satu sumber konten + catatan sinkronisasi.
- **Font tidak termuat di proyektor offline**: font lokal di repo, bukan CDN.
- **Step terlalu banyak**: batas 3–5 per slide; jika lebih, pecah slide.
