# Deck v2 — ukuran teks, tooltip melayang, dan intro per poin

Tanggal: 2026-12-07
Status: disetujui (desain chat), siap dipecah jadi rencana implementasi.
Revisi atas spec: `2026-12-07-ppt-mapping-erd-design.md`.

## 1. Latar

Hasil review user atas deck v1:

1. Ukuran teks tidak bisa diatur. Di proyektor ruang kelas, isi slide ada yang
   kurang terbaca dan tidak ada kontrol untuk memperbesar tanpa mengubah
   tampilan browser (yang akan memotong stage).
2. Deskripsi diagram muncul sebagai caption di bawah diagram. Saat presenter
   mengklik elemen, teksnya berubah, tetapi jauh dari elemen dan kurang tajam.
   User minta card melayang nempel di elemen yang diklik, dengan isi yang lebih
   spesifik ("apa perannya, jadi apa").
3. Tiap poin langsung masuk ke isi. Tidak ada penjelasan "mapping ERD itu apa?",
   "entitas itu apa?", "atribut itu apa?", dan seterusnya. User menilai ini
   celah dan meminta ada penjelasan pembuka.
4. Repo materi `materi-mapping-erd` punya celah yang sama dan harus disamakan.

Tidak ada poin/slide materi baru di repo materi (dicek live: 7 poin A–G, isi
sama). "Beda tanggal" = deskripsi/istilah belum ada di kedua tempat.

## 2. Tujuan dan kriteria sukses

| Tujuan | Kriteria sukses |
|---|---|
| Ukuran teks bisa diatur | 5 tingkat (85–150%), tombol A−/A+ + `+`/`-`/`0`, tersimpan, tetap 1 slide = 1 layar di 3 viewport × 5 tingkat |
| Tooltip melayang | Klik elemen → card muncul nempel di elemen; klik elemen lain → pindah; klik luar/Esc → tutup; isi menyebut peran + hasil mapping; terbaca keyboard |
| Intro per poin | 7 slide intro sebelum A–G, tiap intro menjelaskan "apa itu X" (definisi + 2–3 poin + contoh) |
| Sinkron materi | `materi-mapping-erd` memuat teks pembuka + tooltip yang sama, tanpa quiz |
| Tanpa regresi | Semua pengecekan v1 tetap lulus; tidak ada error konsol |

Non-goals: slide materi baru/slide bonus, mengubah animasi step, mengubah
fitur SFX/fullscreen/help selain menambah kontrol teks.

## 3. Ukuran teks

### 3.1 Skala

- Tingkat: `85%`, `100%`, `115%`, `130%`, `150%` (indeks 0–4, default 2 = 100%).
- Disimpan di `localStorage["ppt.fs"]` sebagai indeks.
- Bila 150% melanggar layar di salah satu dari 3 viewport, tingkat atas
  dibatasi (130% atau 115%) dan batas tercatat di README + harness.

### 3.2 Mekanisme

- Variabel `--fs: 1` di `#stage`. Semua `font-size` di dalam `#slide`
  (dan komponen yang di-render ke slide) memakai `calc(<px> * var(--fs))`.
  Tidak ada ukuran teks isi yang tertinggal dalam px statis.
- Ukuran non-isi tidak diskalakan: chrome, footer, overlay bantuan, tooltip,
  label step.
- Scale stage (`min(vw/1920, vh/1080)`) tetap; karena ukuran teks berubah,
  layout slide memakai flex/grid elastis sehingga ruang tumbuh ke bawah tetapi
  tetap di dalam 1920×1080. Bila 150% membuat satu slide tidak muat, konten
  slide itu lebih dulu dipadatkan (dipecah ke step berikut), bukan font
  dikecilkan.

### 3.3 Kontrol

- `.chrome-actions`: tombol `A−`, `A+` (56×40 px, gaya `.chrome-btn`),
  `aria-label="Perkecil ukuran teks"` / `"Perbesar ukuran teks"`,
  `aria-live="polite"` menampilkan tingkat saat berubah.
- Disabled pada batas bawah/atas.
- Shortcut: `+`/`=` naik, `-`/`_` turun, `0` reset 100%. Tidak aktif saat
  fokus di tombol/input (tombol sudah menangani klik sendiri) dan saat overlay
  bantuan terbuka.
- Tombol bantuan: daftar shortcut ditambah baris teks (`+`/`-`/`0`).

## 4. Tooltip melayang

### 4.1 Komponen

- Satu node `#tip` (`role="tooltip"`, `hidden`) di `index.html`, di dalam
  `#stage`, di atas slide.
- `div.tip-inner` berisi `strong.tip-judul` (dari `aria-label` elemen) dan
  `p.tip-isi` (dari `data-info`).
- Panah `::after` di sisi yang menghadap elemen.

### 4.2 Posisi

- Hitung `rect` elemen dan `rect` stage, koordinat dalam stage (1920×1080).
- Default: di bawah elemen, `left` di tengah elemen, `max-width: 460px`.
- Bila melewati batas bawah stage → tampil di atas elemen (flip).
- `left` di-clamp ke margin 24 px; panah digeser agar tetap menunjuk elemen.
- Ukuran tip melayang (px, tidak diskalakan `--fs`) supaya terbaca konsisten.
- Saat `resize`/ubah `--fs`/ubah step, posisi dihitung ulang; bila elemen
  pemicu hilang (pindah slide) → tip ditutup.

### 4.3 Interaksi

- Klik `.hot` / `.tip-host` → buka tip untuk elemen itu, tutup yang lain.
- Klik elemen lain → tip pindah.
- Klik di luar (bukan elemen pemicu, bukan tip) → tutup.
- `Escape` → tutup; fokus kembali ke elemen pemicu.
- Keyboard: fokus elemen pemicu + `Space`/`Enter` → buka (sudah ada di v1 untuk
  `.hot`, perluas ke `.tip-host`).
- Atribut pemicu: `aria-expanded="true|false"` (SVG hotspot: `aria-expanded`
  string). Tidak memakai `aria-describedby` karena tooltip interaktif bukan
  deskripsi ringkas.
- `.is-active` pada pemicu aktif (sudah ada); tambah cincin fokus terlihat.

### 4.4 Konten

- `data-info` ditulis ulang jadi lebih spesifik: sebut peran elemen dan hasil
  akhirnya di tabel ("Entitas MAHASISWA → tabel mahasiswa, nim jadi PK — karena
  unik tiap baris"), maksimal 3 kalimat / ~140 karakter.
- `aria-label` jadi judul tip ("Entitas Mahasiswa").
- Caption `[data-demo-cap]` dihapus dari slide demo. Diganti hint statis kecil
  `.demo-hint` "Klik elemen untuk detail" (bukan deskripsi).
- Slide 8 (alamat): tiga komponen jadi `.tip-host` HTML; isi per komponen
  menyebut kolom hasil + contoh query.
- Slide 11 (weak entity): hotspot SVG pada diagram (entitas, relasi, kunci
  parsial) memakai tooltip yang sama, menggantikan slide read-only.
- Istilah di slide lain (mis. `pk-box` slide 7) boleh memakai `.tip-host`.

## 5. Slide intro per poin

### 5.1 Arketipe `intro`

Struktur:

```
head: label poin (A..G) + judul "Apa itu X?"
definisi: 1 kalimat tebal, font title
poin: 2-3 li mono (apa / batas / contoh)
contoh: kartu kiri "di dunia nyata" -> kartu kanan "di database"
```

Step: 3 (pertanyaan → definisi+poin → contoh). Reveal tidak mengubah layout.

### 5.2 Isi (draft final, dipakai juga di repo materi)

| Poin | Judul intro | Definisi | Poin |
|---|---|---|---|
| A | Apa itu Mapping ERD? | Mapping ERD adalah pekerjaan menerjemahkan satu ERD (gambar entitas, atribut, relasi) menjadi tabel relasional yang siap di-query. | ERD = rancangan; DBMS hanya baca tabel; hasilnya skema + kunci |
| B | Apa itu entitas? | Entitas adalah objek atau hal nyata yang datanya disimpan; tiap entitas kuat jadi satu tabel. | Entitas = benda, bukan sifat; contoh: Mahasiswa; batas: Alamat bukan entitas |
| C | Apa itu atribut? | Atribut adalah sifat atau data yang dimiliki entitas; jenisnya menentukan jadi berapa kolom. | 4 jenis; komposit/multivalue diperlakukan khusus; nama atribut jadi nama kolom |
| D | Apa itu relasi? | Relasi adalah hubungan bermakna antar entitas; kardinalitasnya (1:1, 1:N, N:M) menentukan di mana foreign key diletakkan. | Relasi bukan tabel baru kecuali N:M; FK menunjuk PK, jadi urutan penting |
| E | Apa itu weak entity? | Weak entity adalah entitas yang tidak punya atribut kunci unik sendiri, sehingga identitasnya berasal dari entitas pemilik. | Contoh Nilai; PK gabungan; garis ganda |
| F | Apa itu multivalue? | Atribut multivalue adalah atribut yang dalam satu entitas bisa punya banyak nilai, sehingga tidak boleh disimpan di satu kolom. | Contoh telepon; melanggar 1NF; pindah tabel |
| G | Kenapa urutannya penting? | Lima langkah mapping berurutan karena foreign key baru bisa ditentukan setelah tabel tujuan dan primary key-nya ada. | entitas → atribut → relasi → N:M → cek |

Nilai tabel di atas adalah draft awal; teks lengkap ditulis di rencana dan
direview user sebelum deploy.

### 5.3 Urutan slide baru

1 cover · 2 peta · **3 intro A** · 4 a-konsep · 5 a-demo ·
**6 intro B** · 7 b-entitas · 8 b-kolom · **9 intro C** · 10 c-atribut ·
11 c-alamat · **12 intro D** · 13 d-relasi · 14 d-fk · **15 intro E** ·
16 e-weak · **17 intro F** · 18 f-multivalue · **19 intro G** · 20 g-langkah ·
21 g-skema · 22 closing

Peta (slide 2) tetap 7 kartu, tidak menampilkan intro.

## 6. Sinkron ke `materi-mapping-erd`

Setelah deck v2 lulus QA dan di-review:
- Tambahkan blok penjelasan pembuka ("APA ITU") di tiap poin 1–7 memakai teks
  §5.2.
- Ganti caption `data-erd-info` dengan card melayang untuk hotspot diagram.
- Quiz tidak ditampilkan (tetap ada di data, tapi UI quiz dihapus/di-skip).
- Uji `node tools/check.mjs` di repo materi + cek live.
- Catatan sinkronisasi di README kedua repo.

## 7. Uji

Harness `tools/check.mjs` ditambah:
- Font: untuk tiap tingkat 85–150 × 3 viewport × semua slide × semua step:
  tidak ada elemen keluar stage, tidak ada teks terpotong, hanya sebagai
  pengecekan; simpan tingkat maksimum yang lulus.
- Tombol A−/A+: kena batas bawah/atas → disabled; `0` reset; `localStorage`.
- Tooltip: klik hotspot → `#tip` terlihat, `aria-expanded=true`, posisi di
  dalam stage, tidak menutupi pemicu; klik hotspot lain → tip pindah; Esc →
  tutup; klik luar → tutup; Space saat fokus → buka; pindah slide → tutup.
- Intro: 7 slide ada; tiap intro memuat "apa itu" + definisi + contoh; langkah
  = 3; total slide = 22.
- Semua uji v1 tetap lulus.

## 8. Risiko

- `calc()` menyentuh seluruh tipografi isi → QA iteratif wajib; harness menutup.
- Tooltip di font 150% bisa keluar → clamp + flip + uji semua pemicu di semua
  tingkat.
- Teks intro bisa membuat slide terlalu padat → intro adalah slide sendiri
  (bukan disisipkan ke slide isi), plus batas ~90 kata per intro.
- Sinkron dua repo bisa divergen → deck adalah sumber tunggal; copy literal,
  README kedua repo menyebut.
