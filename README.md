# PPT Mapping ERD

Deck presentasi web untuk materi **Mapping ERD** (7 poin konversi ERD ke tabel),
ditampilkan penuh satu layar dengan gaya neo-brutalis yang sama seperti
[`materi-mapping-erd`](https://ikinecro.github.io/materi-mapping-erd/).

**Live:** https://ikinecro.github.io/ppt-mapping-erd/

## Isi

22 slide, satu slide satu layar (16:9, desktop). Tiap poin dibuka dengan
slide **intro**: "Apa itu X?" → definisi + 2–3 poin → contoh dunia nyata → database.

| No | Slide | Isi |
|----|-------|-----|
| 1 | Cover | judul, kelompok **mpruy**, MNC University |
| 2 | Peta | 7 poin, A–G, muncul satu per satu |
| 3 | Intro A | apa itu mapping ERD? |
| 4–5 | A | konsep dasar + demo ERD interaktif (hotspot → tooltip) |
| 6 | Intro B | apa itu entitas? |
| 7–8 | B | entitas → tabel, atribut → kolom |
| 9 | Intro C | apa itu atribut? |
| 10–11 | C | 4 jenis atribut + demo pecah Alamat |
| 12 | Intro D | apa itu relasi? |
| 13–14 | D | kardinalitas + toggle salah/benar FK |
| 15 | Intro E | apa itu weak entity? |
| 16 | E | weak entity, PK gabungan + hotspot diagram |
| 17 | Intro F | apa itu multivalue? |
| 18 | F | multivalue, toggle 1NF |
| 19 | Intro G | kenapa urutannya penting? |
| 20–21 | G | urutan kerja, skema akhir |
| 22 | Penutup | 3 aturan + credit |

## Jalan lokal

```bash
python3 -m http.server 8099
```

Buka `http://127.0.0.1:8099/`. Bisa juga buka `index.html` langsung (file://).

## Kontrol keyboard

| Tombol | Aksi |
|--------|------|
| `→` `Space` `Enter` `PageDown` | step berikut, lalu slide berikut |
| `←` `PageUp` | step sebelumnya, lalu slide sebelumnya |
| `Home` / `End` | slide pertama / terakhir |
| `F` | layar penuh |
| `S` | nyala / mati efek suara (default nyala) |
| `?` / `Shift+/` | bantuan |
| `+` `=` / `-` `_` | perbesar / perkecil ukuran teks |
| `0` | ukuran teks kembali 100% |
| `Esc` | tutup tooltip / bantuan |

Diagram dan tombol bisa diklik, atau difokus lalu `Space`/`Enter`.
Kotak kosong di luar elemen atau `Esc` menutup tooltip.

## Ukuran teks

Tombol `A−` / `A+` di chrome, atau `+` / `-`, mengubah ukuran teks lima tingkat:
**85% · 100% (default) · 115% · 130% · 150%**. `0` kembali ke 100%. Pilihan
disimpan di browser. Layout tiap slide menyesuaikan otomatis — semua 22 slide
sudah diuji muat satu layar di kelima tingkat pada 1920×1080, 1440×900, dan
1280×720.

## Tooltip diagram

Klik elemen (kotak, elips, belah ketupat, node Alamat) → kartu melayang muncul
menempel di elemen: judul + "apa perannya, jadi apa di tabel". Tooltip terbaca
keyboard (`Tab` ke elemen, lalu `Space`/`Enter`).

Hash `#/n` menyimpan posisi slide sehingga reload kembali ke slide yang sama.

## Revisi

Semua isi slide ada di **`js/slides.js`**: teks, langkah reveal (`steps`), dan
`body` tiap slide. Untuk mengubah isi, sentuh file itu saja.

- `steps: n` → slide punya `n` langkah reveal; elemen dengan `data-step="k"`
  muncul saat langkah ke-`k`.
- `accent` menentukan warna aksen slide (`yellow`, `blue`, `pink`, `orange`, `green`).
- Layout: `cover`, `map`, `intro`, `split`, `demo`, `beforeafter`, `grid4`, `steps`, `schema`, `closing`.
- Slide `intro` memakai helper `intro({ topik, def, poin, nyata, db })`.
- Tooltip: pemicu pakai `.hot` atau `.tip-host`; judul dari `aria-label`, isi dari `data-info`.

Gaya di `css/style.css`, mesin navigasi di `js/app.js`. Tidak ada dependency,
tidak ada build step.

## Uji

```bash
node tools/check.mjs
```

Membuka deck di Playwright pada 1920×1080, 1440×900, dan 1280×720, untuk
**kelima tingkat ukuran teks**, lalu mengecek tiap slide di tiap langkah: tidak
ada elemen keluar stage, tidak ada teks terpotong, jumlah titik langkah benar,
plus uji navigasi, demo, tooltip (posisi di semua pemicu & tingkat), intro,
toggle, SFX, dan overlay bantuan. Butuh Playwright dari `../flow-app/node_modules`
atau `PLAYWRIGHT_PATH`.

## Catatan sinkronisasi

Deck ini versi presentasi dari repo materi `materi-mapping-erd`. Contoh ERD,
diagram weak entity, dan ikon atribut disalin dari `js/content.js` repo itu.
Kalau materinya berubah, salin ulang bagian terkait ke `js/slides.js` dan
jalankan ulang `node tools/check.mjs`.

## Target layar

Desktop, 1920×1080 (aman sampai 1280×720). Kanvas 16:9 di-scale otomatis,
tanpa scroll. Tidak untuk HP.
