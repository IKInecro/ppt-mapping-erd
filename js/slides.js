/* Data slide. Satu-satunya file yang perlu disentuh untuk revisi konten. */
(function () {
  "use strict";

  var MAP = [
    { kode: "A", accent: "yellow", judul: "Konsep Dasar", sub: "ERD → tabel", skema: "mahasiswa(nim PK)" },
    { kode: "B", accent: "blue", judul: "Konversi Entitas", sub: "1 entitas = 1 tabel", skema: "mahasiswa(nim PK)" },
    { kode: "C", accent: "pink", judul: "Konversi Atribut", sub: "4 jenis, 4 perlakuan", skema: "alamat → 3 kolom" },
    { kode: "D", accent: "yellow", judul: "Konversi Relasi", sub: "FK di sisi yang benar", skema: "1:N → fk di N" },
    { kode: "E", accent: "blue", judul: "Weak Entity", sub: "PK gabungan", skema: "PK(nim, kode_mk)" },
    { kode: "F", accent: "orange", judul: "Penanganan Multivalue", sub: "Pisahkan tabel", skema: "telepon(nim, nomor)" },
    { kode: "G", accent: "green", judul: "Sintesis", sub: "Urutan kerja", skema: "5 langkah berurutan" }
  ];

  var mapCards = MAP.map(function (m, i) {
    return (
      '<article class="map-card is-' + m.kode.toLowerCase() + '" data-step="' + (i + 1) + '">' +
        '<span class="map-kode">' + m.kode + "</span>" +
        "<h2>" + m.judul + "</h2>" +
        '<p class="map-sub">' + m.sub + "</p>" +
        '<p class="map-schema">' + m.skema + "</p>" +
      "</article>"
    );
  }).join("");

  var ERD_CHEN = `
  <svg viewBox="0 0 360 300" role="img" aria-labelledby="erdA-title">
    <title id="erdA-title">ERD Mahasiswa mengambil Mata Kuliah, lengkap dengan atribut komposit Alamat</title>
    <g stroke="#111" stroke-width="2.5" fill="#fff">
      <ellipse cx="50" cy="32" rx="32" ry="11"/>
      <ellipse cx="116" cy="32" rx="26" ry="11"/>
      <rect x="20" y="92" width="104" height="38"/>
      <ellipse cx="52" cy="168" rx="44" ry="12"/>
      <ellipse cx="122" cy="190" rx="30" ry="11"/>
      <ellipse cx="46" cy="244" rx="29" ry="11"/>
      <ellipse cx="100" cy="244" rx="22" ry="11"/>
      <ellipse cx="146" cy="244" rx="20" ry="11"/>
      <ellipse cx="200" cy="244" rx="31" ry="11"/>
      <polygon points="180,126 224,150 180,174 136,150"/>
      <rect x="236" y="92" width="104" height="38"/>
      <ellipse cx="282" cy="32" rx="40" ry="11"/>
      <ellipse cx="296" cy="172" rx="30" ry="12"/>
      <ellipse cx="332" cy="236" rx="24" ry="11"/>
    </g>
    <g stroke="#111" stroke-width="2.5" fill="none">
      <path d="M50 43 L58 92"/>
      <path d="M116 43 L88 92"/>
      <path d="M58 130 L52 156"/>
      <path d="M86 130 L116 179"/>
      <path d="M122 202 L122 214"/>
      <path d="M46 214 H200"/>
      <path d="M46 214 L46 233"/>
      <path d="M100 214 L100 233"/>
      <path d="M146 214 L146 233"/>
      <path d="M200 214 L200 233"/>
      <path d="M124 115 L136 150"/>
      <path d="M236 115 L224 150"/>
      <path d="M282 43 L288 92"/>
      <path d="M334 130 L334 224"/>
    </g>
    <g font-family="'JetBrains Mono',monospace" font-size="8" fill="#111" text-anchor="middle">
      <text x="50" y="35">NIM (PK)</text>
      <text x="116" y="35">Nama</text>
      <text x="52" y="171" font-size="7.5">Tanggal_Lahir</text>
      <text x="122" y="193">Alamat</text>
      <text x="46" y="247">No_Telp</text>
      <text x="100" y="247">Jalan</text>
      <text x="146" y="247">Kota</text>
      <text x="200" y="247">Kode_Pos</text>
      <text x="282" y="35">Kode_MK (PK)</text>
      <text x="296" y="175">NamaMK</text>
      <text x="332" y="239">SKS</text>
      <text x="72" y="116" font-size="10" font-weight="700">MAHASISWA</text>
      <text x="288" y="116" font-size="10" font-weight="700">MATA_KULIAH</text>
      <text x="180" y="153" font-size="8" font-weight="700">Mengambil</text>
      <text x="133" y="110" font-size="9" font-weight="700">N</text>
      <text x="227" y="110" font-size="9" font-weight="700">M</text>
    </g>
    <text x="180" y="286" font-family="'JetBrains Mono',monospace" font-size="8.5" fill="#555" text-anchor="middle">elips = atribut · belah ketupat = relasi · (PK) = primary key</text>
    <g class="hotspots">
      <rect class="hot" x="16" y="88" width="112" height="46" fill="transparent" role="button" tabindex="0"
        data-info="Entitas MAHASISWA → tabel mahasiswa. NIM jadi PK karena unik tiap baris; atribut lain jadi kolom." aria-label="Entitas Mahasiswa"/>
      <rect class="hot" x="232" y="88" width="112" height="46" fill="transparent" role="button" tabindex="0"
        data-info="Entitas MATA_KULIAH → tabel mata_kuliah. Kode_MK jadi PK; nama_mk dan sks jadi kolom." aria-label="Entitas Mata Kuliah"/>
      <rect class="hot" x="132" y="122" width="96" height="56" fill="transparent" role="button" tabindex="0"
        data-info="Relasi Mengambil (N:M) → tabel jembatan mengambil, kolom nim FK + kode_mk FK." aria-label="Relasi Mengambil"/>
      <ellipse class="hot" cx="50" cy="32" rx="34" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="Atribut NIM → kolom nim, jadi PK tabel mahasiswa karena unik tiap baris." aria-label="Atribut NIM"/>
      <ellipse class="hot" cx="116" cy="32" rx="28" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="Atribut Nama → kolom nama biasa. Bukan kunci, karena bisa sama untuk dua orang." aria-label="Atribut Nama"/>
      <ellipse class="hot" cx="52" cy="168" rx="46" ry="15" fill="transparent" role="button" tabindex="0"
        data-info="Atribut Tanggal_Lahir → kolom tanggal_lahir. Umur dihitung saat query, tidak disimpan." aria-label="Atribut Tanggal Lahir"/>
      <ellipse class="hot" cx="122" cy="190" rx="32" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="Atribut komposit Alamat → tiga kolom: jalan, kota, kode_pos (bukan satu kolom 'alamat')." aria-label="Atribut Alamat"/>
      <ellipse class="hot" cx="46" cy="244" rx="31" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="No_Telp di ERD ini sifatnya komposit. Kalau banyak nomor per orang → tabel telepon (poin F)." aria-label="Atribut No Telp"/>
      <ellipse class="hot" cx="100" cy="244" rx="24" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="Komponen Jalan → kolom jalan. Contoh query: WHERE jalan = &quot;Merdeka&quot;." aria-label="Atribut Jalan"/>
      <ellipse class="hot" cx="146" cy="244" rx="22" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="Komponen Kota → kolom kota. Contoh query: WHERE kota = &quot;Bandung&quot;." aria-label="Atribut Kota"/>
      <ellipse class="hot" cx="200" cy="244" rx="33" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="Komponen Kode_Pos → kolom kode_pos. Tiap bagian Alamat dapat kolom sendiri." aria-label="Atribut Kode Pos"/>
      <ellipse class="hot" cx="282" cy="32" rx="42" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="Atribut Kode_MK → kolom kode_mk, jadi PK tabel mata_kuliah karena unik." aria-label="Atribut Kode MK"/>
      <ellipse class="hot" cx="296" cy="172" rx="32" ry="15" fill="transparent" role="button" tabindex="0"
        data-info="Atribut NamaMK → kolom nama_mk biasa. Namanya tidak dijamin unik, jadi bukan kunci." aria-label="Atribut Nama MK"/>
      <ellipse class="hot" cx="332" cy="236" rx="26" ry="14" fill="transparent" role="button" tabindex="0"
        data-info="Atribut SKS → kolom sks di tabel mata_kuliah (angka, bukan kunci)." aria-label="Atribut SKS"/>
    </g>
  </svg>`;


  var WEAK_CHEN = `
  <svg viewBox="0 0 340 258" role="img" aria-labelledby="erdE-title">
    <title id="erdE-title">Weak entity Nilai di dalam relasi Mengambil, dengan garis ganda dan kunci parsial</title>
    <g stroke="#111" stroke-width="3" fill="#fff">
      <rect x="8" y="52" width="92" height="40"/>
      <rect x="240" y="52" width="92" height="40"/>
      <polygon points="170,46 212,72 170,98 128,72"/>
      <rect x="132" y="146" width="76" height="40"/>
      <rect class="weak-double" x="138" y="152" width="64" height="28" fill="none"/>
      <ellipse class="weak-double" cx="170" cy="226" rx="28" ry="12" fill="none" stroke-dasharray="6 5"/>
    </g>
    <g stroke="#111" stroke-width="3" fill="none">
      <path d="M100 72 L128 72"/>
      <path d="M212 72 L240 72"/>
      <path class="weak-double" d="M165 98 L165 146"/>
      <path d="M170 98 L170 146"/>
      <path d="M170 192 L170 210"/>
    </g>
    <text x="170" y="176" font-family="'JetBrains Mono',monospace" font-size="10" font-weight="700" text-anchor="middle">NILAI</text>
    <g font-family="'JetBrains Mono',monospace" font-size="10" fill="#111" text-anchor="middle">
      <text x="54" y="77">MAHASISWA</text>
      <text x="286" y="77">MATA_KULIAH</text>
      <text x="170" y="76" font-size="8" font-weight="700">MENGAMBIL</text>
      <text x="170" y="246" font-size="9">kunci parsial</text>
    </g>
    <text x="188" y="126" font-family="'JetBrains Mono',monospace" font-size="9" fill="#555">identifying</text>
    <g class="hotspots">
      <rect class="hot" x="4" y="48" width="100" height="48" fill="transparent" role="button" tabindex="0"
        data-info="MAHASISWA entitas kuat, punya PK nim. Tanpa NILAI pun tetap bisa berdiri sendiri." aria-label="Entitas Mahasiswa"/>
      <rect class="hot" x="236" y="48" width="100" height="48" fill="transparent" role="button" tabindex="0"
        data-info="MATA_KULIAH entitas kuat, PK kode_mk. Memberi satu bagian identitas ke NILAI." aria-label="Entitas Mata Kuliah"/>
      <polygon class="hot" points="170,46 212,72 170,98 128,72" fill="transparent" role="button" tabindex="0"
        data-info="Mengambil = identifying relation. Relasi ini yang memberi identitas ke weak entity NILAI." aria-label="Identifying relation"/>
      <rect class="hot" x="132" y="146" width="76" height="40" fill="transparent" role="button" tabindex="0"
        data-info="NILAI weak entity, persegi ganda. Jadi tabel nilai tanpa PK mandiri." aria-label="Weak entity Nilai"/>
      <ellipse class="hot" cx="170" cy="226" rx="28" ry="12" fill="transparent" role="button" tabindex="0"
        data-info="Kunci parsial: unik hanya di dalam satu pemilik, bukan global. PK gabung dengan kunci pemilik." aria-label="Kunci parsial"/>
    </g>
  </svg>`;

  var SCHEMA_A =
    "mahasiswa  (nim PK, nama, tanggal_lahir,\n" +
    "            jalan, kota, kode_pos)\n" +
    "mata_kuliah(kode_mk PK, nama_mk, sks)\n" +
    "mengambil  (nim FK, kode_mk FK, PK(nim, kode_mk))";

  /* Arketipe slide pembuka tiap poin: pertanyaan -> definisi + poin -> contoh. */
  /* Gambar pendukung di kanan slide intro (mis. "apaitu.png").
     Gambar = 35% lebar kanvas (1920*0.35 = 672px). */
  function introShot(src, alt) {
    return (
      '<figure class="intro-shot" data-step="1">' +
        "<img src=" + JSON.stringify(src) + ' alt="' + alt + '" width="622" height="616" loading="eager" decoding="async">' +
      "</figure>"
    );
  }

  /* Konten teks intro: pertanyaan -> definisi + poin -> contoh. */
  function intro(o) {
    return (
      '<div class="intro' + (o.gambar ? " intro-wide" : "") + '">' +
        (o.gambar ? '<div class="intro-main">' : "") +
        '<p class="intro-q" data-step="1">' + (o.tanya || "Apa itu") + " <b>" + o.topik + "</b>?</p>" +
        '<p class="intro-def" data-step="2">' + o.def + "</p>" +
        '<ul class="intro-points" data-step="2">' +
          o.poin.map(function (p) { return "<li>" + p + "</li>"; }).join("") +
        "</ul>" +
        '<div class="intro-contoh" data-step="3">' +
          '<div class="intro-card"><span>di dunia nyata</span><strong>' + o.nyata[0] + "</strong><p>" + o.nyata[1] + "</p></div>" +
          '<div class="intro-arrow" aria-hidden="true">→</div>' +
          '<div class="intro-card"><span>di database</span><strong>' + o.db[0] + "</strong><p>" + o.db[1] + "</p></div>" +
        "</div>" +
        (o.gambar ? "</div>" + o.gambar : "") +
      "</div>"
    );
  }

  /* Slide gambar tunggal: QR materi (sebelum intro) dan ilustrasi 7 poin. */
  function picSlide(src, alt, w, h, note) {
    return (
      '<div class="pic">' +
        "<figure>" +
          "<img src=" + JSON.stringify(src) + ' alt="' + alt + '" width="' + w + '" height="' + h + '" loading="eager" decoding="async">' +
        "</figure>" +
        (note ? '<p class="pic-note">' + note + "</p>" : "") +
      "</div>"
    );
  }
  window.SLIDES = [
    {
      id: "cover",
      layout: "cover",
      accent: "yellow",
      kode: "",
      title: "MAPPING ERD",
      lead: "",
      steps: 2,
      body:
        '<section class="cover">' +
          '<div class="cover-main">' +
            '<p class="cover-label">BASIS DATA · P5</p>' +
            '<h1 class="cover-title">MAPPING<br><span class="hl">ERD</span></h1>' +
            '<p class="cover-lead" data-step="1">Dari ERD ke tabel yang bisa di-query.</p>' +
            '<p class="cover-hint" data-step="1"><span class="arrow">→</span> untuk mulai</p>' +
          "</div>" +
          '<aside class="cover-side" data-step="2">' +
            '<p class="cover-row"><span>TUGAS</span><b>Mapping ERD</b></p>' +
            '<p class="cover-row"><span>KELOMPOK</span><b>mpruy</b></p>' +
            '<p class="cover-row"><span>KAMPUS</span><b>MNC University</b></p>' +
            '<p class="cover-row"><span>DOSEN</span><b>Elfina Maulid, S.Pd., M.Kom.</b></p>' +
          "</aside>" +
        "</section>"
    },
    {
      id: "kelompok",
      layout: "picture",
      accent: "yellow",
      kode: "KELOMPOK",
      title: "mpruy",
      lead: "",
      steps: 0,
      body:
        '<div class="kelompok">' +
          "<figure>" +
            '<img src="kelompok.jpeg" alt="Foto kelompok mpruy" width="1696" height="599" loading="eager" decoding="async">' +
            "<figcaption>Kelompok mpruy</figcaption>" +
          "</figure>" +
        "</div>"
    },
    {
      id: "peta-gambar",
      layout: "picture",
      accent: "blue",
      kode: "PETA",
      title: "Tujuh Poin",
      lead: "",
      steps: 0,
      body: picSlide("7point.png", "Ilustrasi tujuh poin mapping ERD", 1080, 1080, "")
    },
    {
      id: "map",
      layout: "map",
      accent: "yellow",
      kode: "PETA",
      title: "Tujuh Poin",
      lead: "Satu aturan per poin. Urutannya penting.",
      steps: 7,
      body: '<div class="map-grid">' + mapCards + "</div>"
    },
    {
      id: "qr",
      layout: "picture",
      accent: "pink",
      kode: "SCAN",
      title: "Materi Lengkap",
      lead: "",
      steps: 0,
      body: picSlide(
        "qrcode.png",
        "QR code menuju materi lengkap mapping ERD di GitHub",
        450, 450,
        "<b>Scan untuk materi lengkap</b>ikinecro.github.io/materi-mapping-erd"
      )
    },
    {
      id: "intro-a",
      layout: "intro",
      accent: "yellow",
      kode: "A",
      title: "Apa itu Mapping ERD?",
      lead: "",
      steps: 3,
      body: intro({
        topik: "Mapping ERD",
        def: "Mapping ERD adalah pekerjaan menerjemahkan satu ERD (gambar entitas, atribut, relasi) menjadi tabel relasional yang siap di-query.",
        poin: [
          "<b>ERD = rancangan.</b> Gambarnya dipakai untuk berpikir, bukan untuk dibuka aplikasi.",
          "<b>DBMS hanya baca tabel.</b> Tidak ada kotak, elips, atau belah ketupat di dalam database.",
          "<b>Hasilnya skema + kunci.</b> Tabel, kolom, primary key, foreign key — siap diisi data.",
        ],
        nyata: ["Daftar nilai di papan", "Dosen mencatat siapa mengambil apa"],
        db: ["Tabel relasional", "mahasiswa · mata_kuliah · mengambil"],
        gambar: introShot("apaitu.png", "Diagram apa itu mapping ERD: dari ERD ke tabel relasional"),
      }),
    },
    {
      id: "a-konsep",
      layout: "split",
      accent: "yellow",
      kode: "A",
      title: "Konsep Dasar",
      lead: "ERD → tabel",
      steps: 3,
      body:
        '<div class="split a-split">' +
          '<div class="col">' +
            '<p class="hook">ERD itu gambar kerja. DBMS cuma mau tabel. Mapping adalah penerjemahnya.</p>' +
            '<ul class="chips" data-step="1">' +
              '<li class="chip"><i></i>ERD: model konseptual</li>' +
              '<li class="chip"><i></i>Tabel: model logis</li>' +
              '<li class="chip"><i></i>1 kolom = 1 nilai</li>' +
              '<li class="chip"><i></i>PK &amp; FK penentu bentuk</li>' +
            "</ul>" +
          "</div>" +
          '<div class="col" data-step="2">' +
            '<table class="table-brutal">' +
              "<caption>Dua dunia yang dijembatani</caption>" +
              "<thead><tr><th>Aspek</th><th>ERD</th><th>Tabel</th></tr></thead>" +
              "<tbody>" +
                "<tr><td>Bentuk</td><td>entitas, atribut, relasi</td><td>baris &amp; kolom berkunci</td></tr>" +
                "<tr><td>Nilai</td><td>boleh multivalue</td><td>wajib atomic</td></tr>" +
                "<tr><td>Hubungan</td><td>garis &amp; belah ketupat</td><td>foreign key</td></tr>" +
                "<tr><td>Contoh</td><td>Mahasiswa — Mengambil — MK</td><td>mahasiswa(nim) · nilai(nim, kode_mk)</td></tr>" +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</div>" +
        '<p class="keyline" data-step="3">Mapping bukan menggambar ulang. Ini menyesuaikan tiap komponen ERD ke bentuk yang sah.</p>'
    },
    {
      id: "a-demo",
      layout: "demo",
      accent: "yellow",
      kode: "A",
      title: "Dari Gambar ke Tiga Tabel",
      lead: "Klik kotak, elips, atau belah ketupat.",
      steps: 3,
      body:
        '<div class="split split-demo">' +
          '<div class="diagram" data-step="1">' +
            ERD_CHEN +

          "</div>" +
          '<div class="col demo-aside" data-step="2">' +
            '<p class="stat"><b>3</b><span>tabel hasil<br>dari satu diagram</span></p>' +
            '<p class="col-label">Hasil mapping</p>' +
            '<div class="terminal">' +
              '<div class="terminal-bar"><i></i>SKEMA RELASIONAL</div>' +
              "<pre>" + SCHEMA_A + "</pre>" +
            "</div>" +
            '<p class="note" data-step="3">Elips jadi kolom. Belah ketupat N:M jadi tabel jembatan. Nama tabel mengikuti entitas.</p>' +
          "</div>" +
        "</div>"
    },
    {
      id: "intro-b",
      layout: "intro",
      accent: "blue",
      kode: "B",
      title: "Konversi Entitas: Apa itu Entitas?",
      lead: "",
      steps: 3,
      body: intro({
        /* Langkahnya "konversi", tapi slide tetap menjawab "apa itu X". */
        tanya: "Konversi Entitas:",
        topik: "Entitas",
        def: "Entitas adalah objek atau hal nyata yang datanya disimpan; tiap entitas kuat jadi satu tabel.",
        poin: [
          "<b>Entitas = benda, bukan sifat.</b> Benda bisa punya banyak baris data sendiri.",
          "<b>Contoh: Mahasiswa.</b> Tiap mahasiswa punya NIM, nama, dan tanggal lahir sendiri.",
          "<b>Batas: Alamat bukan entitas.</b> Alamat menempel pada mahasiswa; ia atribut, bukan tabel sendiri.",
        ],
        nyata: ["Mahasiswa dan Mata Kuliah", "Dua jenis benda yang diurus"],
        db: ["Dua tabel", "mahasiswa · mata_kuliah"],
      }),
    },
    {
      id: "b-entitas",
      layout: "split",
      accent: "blue",
      kode: "B",
      title: "Konversi Entitas",
      lead: "1 entitas = 1 tabel",
      steps: 3,
      body:
        '<div class="split b-split">' +
          '<div class="col">' +
            '<p class="hook">Satu entitas kuat jadi satu tabel. Primary key ditentukan di langkah ini.</p>' +
            '<table class="table-brutal" data-step="1">' +
              "<caption>Empat langkah konversi entitas</caption>" +
              "<thead><tr><th>#</th><th>Langkah</th><th>Hasil</th></tr></thead>" +
              "<tbody>" +
                "<tr><td>1</td><td>Identifikasi entitas</td><td>pastikan itu objek, bukan atribut</td></tr>" +
                "<tr><td>2</td><td>Bentuk tabel</td><td>nama tabel mewakili objek</td></tr>" +
                "<tr><td>3</td><td>Masukkan atribut</td><td>jadi kolom dengan tipe data</td></tr>" +
                "<tr><td>4</td><td>Tandai primary key</td><td>gabungkan kalau kuncinya komposit</td></tr>" +
              "</tbody>" +
            "</table>" +
          "</div>" +
          '<div class="col b-aside">' +
            '<div class="pk-box tip-host" data-step="2" role="button" tabindex="0" aria-label="Primary key" data-info="PK = kolom penanda baris. NIM unik tiap mahasiswa, jadi baris lain tidak bisa punya NIM sama.">' +
              '<span class="pk-kode">PK</span>' +
              '<p><b>NIM</b> unik untuk tiap mahasiswa. Kolom ini yang jadi identitas baris — bukan nama, karena nama bisa sama.</p>' +
            "</div>" +
            '<div class="terminal" data-step="3">' +
              '<div class="terminal-bar"><i></i>HASIL TABEL MAHASISWA</div>' +
              "<pre>mahasiswa (\n  nim           CHAR(8)      PK,\n  nama          VARCHAR(60),\n  tanggal_lahir DATE,\n  jalan         VARCHAR(80),\n  kota          VARCHAR(40),\n  kode_pos      CHAR(5)\n)</pre>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    {
      id: "b-kolom",
      layout: "beforeafter",
      accent: "blue",
      kode: "B",
      title: "Atribut Jadi Kolom",
      lead: "Elips di ERD turun jadi kolom di tabel.",
      steps: 3,
      body:
        '<div class="ba-grid">' +
          '<div class="ba-side" data-step="1">' +
            '<span class="ba-badge before">SEBELUM</span>' +
            '<p class="ba-title">Atribut di ERD</p>' +
            '<ul class="ba-list">' +
              "<li><b>NIM</b><span>kunci</span></li>" +
              "<li><b>Nama</b><span>sederhana</span></li>" +
              "<li><b>Tanggal_Lahir</b><span>sederhana</span></li>" +
              '<li><b>Alamat</b><span>komposit</span></li>' +
              '<li class="sub"><b>Jalan</b><span>bagian</span></li>' +
              '<li class="sub"><b>Kota</b><span>bagian</span></li>' +
              '<li class="sub"><b>Kode_Pos</b><span>bagian</span></li>' +
            "</ul>" +
          "</div>" +
          '<div class="ba-arrow" aria-hidden="true">→</div>' +
          '<div class="ba-side" data-step="2">' +
            '<span class="ba-badge after">SESUDAH</span>' +
            '<p class="ba-title">Kolom di tabel</p>' +
            '<table class="ba-table">' +
              "<tr><td><b>nim</b></td><td>CHAR(8)</td><td>PK</td></tr>" +
              "<tr><td><b>nama</b></td><td>VARCHAR(60)</td><td></td></tr>" +
              "<tr><td><b>tanggal_lahir</b></td><td>DATE</td><td></td></tr>" +
              "<tr><td><b>jalan</b></td><td>VARCHAR(80)</td><td></td></tr>" +
              "<tr><td><b>kota</b></td><td>VARCHAR(40)</td><td></td></tr>" +
              "<tr><td><b>kode_pos</b></td><td>CHAR(5)</td><td></td></tr>" +
            "</table>" +
          "</div>" +
        "</div>" +
        '<p class="keyline" data-step="3">Alamat tidak disimpan sebagai satu kolom. Ia dipecah jadi jalan, kota, kode_pos. Foreign key menyusul setelah semua tabel punya primary key.</p>'
    },
    {
      id: "intro-c",
      layout: "intro",
      accent: "pink",
      kode: "C",
      title: "Konversi Atribut: Apa itu Atribut?",
      lead: "",
      steps: 3,
      body: intro({
        tanya: "Konversi Atribut:",
        topik: "Atribut",
        def: "Atribut adalah sifat atau data yang dimiliki entitas; jenisnya menentukan jadi berapa kolom.",
        poin: [
          "<b>Empat jenis.</b> Sederhana, komposit, multivalue, dan turunan.",
          "<b>Komposit &amp; multivalue diperlakukan khusus.</b> Komposit dipecah; multivalue pindah tabel.",
          "<b>Nama atribut jadi nama kolom.</b> Nama di ERD dipakai apa adanya di tabel.",
        ],
        nyata: ["Data tiap mahasiswa", "NIM, nama, tanggal lahir, alamat"],
        db: ["Kolom di tabel", "nim · nama · tanggal_lahir · jalan…"],
      }),
    },
    {
      id: "c-atribut",
      layout: "grid4",
      accent: "pink",
      kode: "C",
      title: "Konversi Atribut",
      lead: "4 jenis, 4 perlakuan",
      steps: 3,
      body:
        '<div class="attr-grid" data-step="1">' +
          '<article class="attr-card">' +
            '<span class="attr-ico"><svg viewBox="0 0 64 44"><ellipse cx="32" cy="22" rx="24" ry="12" fill="#fff" stroke="#111" stroke-width="3"/></svg></span>' +
            '<strong>Sederhana</strong><span class="attr-desc">langsung jadi kolom</span><em>Nama · NIM · SKS</em>' +
          "</article>" +
          '<article class="attr-card">' +
            '<span class="attr-ico"><svg viewBox="0 0 64 44"><ellipse cx="32" cy="10" rx="18" ry="8" fill="#fff" stroke="#111" stroke-width="2.5"/><path d="M32 18v8M14 26v8M32 26v8M50 26v8M14 26H50" fill="none" stroke="#111" stroke-width="2.5"/><ellipse cx="14" cy="37" rx="10" ry="5" fill="#fff" stroke="#111" stroke-width="2.5"/><ellipse cx="32" cy="37" rx="10" ry="5" fill="#fff" stroke="#111" stroke-width="2.5"/><ellipse cx="50" cy="37" rx="10" ry="5" fill="#fff" stroke="#111" stroke-width="2.5"/></svg></span>' +
            '<strong>Komposit</strong><span class="attr-desc">dipecah per bagian</span><em>Alamat → Jalan, Kota, Kode Pos</em>' +
          "</article>" +
          '<article class="attr-card">' +
            '<span class="attr-ico"><svg viewBox="0 0 64 44"><ellipse cx="28" cy="22" rx="20" ry="11" fill="#fff" stroke="#111" stroke-width="3"/><ellipse cx="36" cy="22" rx="20" ry="11" fill="#fff" stroke="#111" stroke-width="3"/></svg></span>' +
            '<strong>Multivalue</strong><span class="attr-desc">pindah ke tabel sendiri</span><em>Nomor Telepon · Email</em>' +
          "</article>" +
          '<article class="attr-card">' +
            '<span class="attr-ico"><svg viewBox="0 0 64 44"><ellipse cx="24" cy="22" rx="18" ry="10" fill="#fff" stroke="#111" stroke-width="2.5" stroke-dasharray="5 4"/><path d="M44 22h12M52 16l6 6-6 6" fill="none" stroke="#111" stroke-width="2.5"/></svg></span>' +
            '<strong>Turunan</strong><span class="attr-desc">nggak disimpan</span><em>Umur dari Tanggal Lahir</em>' +
          "</article>" +
        "</div>" +
        '<div class="c-table" data-step="2">' +
          '<table class="table-brutal">' +
            "<caption>Tabel 1. Perlakuan tiap jenis atribut</caption>" +
            "<thead><tr><th>Jenis</th><th>Contoh</th><th>Perlakuan</th></tr></thead>" +
            "<tbody>" +
              "<tr><td>Sederhana</td><td>Nama, NIM, SKS</td><td>satu kolom</td></tr>" +
              "<tr><td>Komposit</td><td>Alamat</td><td>dipecah jadi beberapa kolom</td></tr>" +
              "<tr><td>Multivalue</td><td>Nomor Telepon</td><td>tabel baru + FK</td></tr>" +
              "<tr><td>Turunan</td><td>Umur</td><td>tidak disimpan</td></tr>" +
            "</tbody>" +
          "</table>" +
        "</div>" +
        '<p class="keyline" data-step="3">Kalau ragu: bisa nggak satu kolom ini diisi dua nilai? Kalau bisa, itu multivalue — pisahkan.</p>'
    },
    {
      id: "c-alamat",
      layout: "demo",
      accent: "pink",
      kode: "C",
      title: "Alamat Dipecah",
      lead: "Satu atribut komposit jadi tiga kolom.",
      steps: 2,
      body:
        '<div class="split split-demo alamat-split">' +
          '<div class="col" data-step="1">' +
            '<p class="col-label">Atribut komposit</p>' +
            '<div class="alamat-tree">' +
              '<div class="tree-top">ALAMAT</div>' +
              '<div class="tree-stem"></div>' +
              '<div class="tree-branches">' +
                '<button class="hot tree-node" data-part="jalan" data-info="Komponen Jalan → kolom jalan. Contoh query: WHERE jalan = &quot;Merdeka&quot;." aria-label="Komponen Jalan">Jalan</button>' +
                '<button class="hot tree-node" data-part="kota" data-info="Komponen Kota → kolom kota. Contoh query: WHERE kota = &quot;Bandung&quot;." aria-label="Komponen Kota">Kota</button>' +
                '<button class="hot tree-node" data-part="kode-pos" data-info="Komponen Kode_Pos → kolom kode_pos. Tiap bagian Alamat dapat kolom sendiri." aria-label="Komponen Kode Pos">Kode_Pos</button>' +
              "</div>" +
            "</div>" +
            '<p class="demo-hint">Klik komponen Alamat buat lihat hasilnya.</p>' +
          "</div>" +
          '<div class="col alamat-aside" data-step="2">' +
            '<p class="stat"><b>3</b><span>kolom hasil dari<br>satu atribut</span></p>' +
            '<p class="col-label">Sebelum → sesudah</p>' +
            '<div class="terminal">' +
              '<div class="terminal-bar"><i></i>SATU ATRIBUT, TIGA KOLOM</div>' +
              "<pre>-- sebelum\nmahasiswa(nim PK, nama, alamat)\n\n-- sesudah\nmahasiswa(nim PK, nama,\n          jalan, kota, kode_pos)</pre>" +
            "</div>" +
            '<p class="note">Yang disimpan bukan “Alamat” sebagai satu teks, tapi bagian-bagiannya. Query jadi presisi: <b>WHERE kota = &quot;Bandung&quot;</b>.</p>' +
          "</div>" +
        "</div>"
    },
    {
      id: "intro-d",
      layout: "intro",
      accent: "green",
      kode: "D",
      title: "Konversi Relasi: Apa itu Relasi?",
      lead: "",
      steps: 3,
      body: intro({
        tanya: "Konversi Relasi:",
        topik: "Relasi",
        def: "Relasi adalah hubungan bermakna antar entitas; kardinalitasnya (1:1, 1:N, N:M) menentukan di mana foreign key diletakkan.",
        poin: [
          "<b>Relasi bukan tabel baru</b> — kecuali N:M, yang butuh tabel jembatan.",
          "<b>FK menunjuk PK.</b> Foreign key hanya sah jika primary key tujuan sudah ada.",
          "<b>Karena itu urutan penting.</b> Tabel tujuan dulu, baru FK-nya.",
        ],
        nyata: ["Mahasiswa mengambil MK", "Satu mahasiswa, banyak mata kuliah"],
        db: ["Tabel jembatan", "mengambil(nim FK, kode_mk FK)"],
      }),
    },
    {
      id: "d-relasi",
      layout: "split",
      accent: "yellow",
      kode: "D",
      title: "Konversi Relasi",
      lead: "FK di sisi yang benar",
      steps: 3,
      body:
        '<div class="d-rel" data-step="2">' +
          '<div class="card-rows" data-step="1">' +
            '<div class="card-row"><span class="rel-kode">1 : 1</span><div><strong>Satu ke satu</strong><span>FK di salah satu sisi + UNIQUE</span></div><em>dosen — ruang kantor</em></div>' +
            '<div class="card-row"><span class="rel-kode">1 : N</span><div><strong>Satu ke banyak</strong><span>FK di tabel sisi banyak</span></div><em>dosen wali — mahasiswa</em></div>' +
            '<div class="card-row"><span class="rel-kode">N : M</span><div><strong>Banyak ke banyak</strong><span>tabel baru, PK gabungan dua FK</span></div><em>mahasiswa — mata kuliah</em></div>' +
          "</div>" +
          '<table class="table-brutal" data-step="2">' +
            "<caption>Tabel 2. Aturan konversi relasi</caption>" +
            "<thead><tr><th>Relasi</th><th>Aturan</th><th>Contoh</th></tr></thead>" +
            "<tbody>" +
              "<tr><td>1 : 1</td><td>FK di satu sisi, diberi UNIQUE</td><td>dosen–ruang</td></tr>" +
              "<tr><td>1 : N</td><td>FK di tabel sisi banyak</td><td>dosen wali–mahasiswa</td></tr>" +
              "<tr><td>N : M</td><td>tabel baru: dua FK = PK gabungan</td><td>mahasiswa–MK</td></tr>" +
            "</tbody>" +
          "</table>" +
        "</div>" +
        '<p class="keyline" data-step="3">N:M selalu butuh tabel baru. PK gabungannya yang mencegah pasangan data dobel.</p>'
    },
    {
      id: "d-fk",
      layout: "demo",
      accent: "yellow",
      kode: "D",
      title: "Taruh FK di Mana?",
      lead: "Contoh 1:N: satu dosen wali, banyak mahasiswa.",
      steps: 3,
      body:
        '<div class="split d-demo">' +
          '<div class="col">' +
            '<div class="toggle-row" data-step="1">' +
              '<button type="button" class="toggle-btn is-wrong" data-toggle="wrong" aria-pressed="false">SALAH</button>' +
              '<button type="button" class="toggle-btn is-right" data-toggle="right" aria-pressed="false">BENAR</button>' +
            "</div>" +
            '<div class="toggle-panels" data-step="2">' +
              '<div class="toggle-panel" data-toggle-panel="wrong">' +
                '<p class="tp-label">FK di tabel dosen</p>' +
                '<div class="terminal"><pre>dosen(nip PK, nama, nim FK)\n                    ^\nsatu kolom, satu nilai</pre></div>' +
                '<p class="tp-why">Salah. Satu dosen membimbing banyak mahasiswa, sedangkan kolom <b>nim</b> cuma bisa menampung satu nilai.</p>' +
                '<table class="mini-table"><tr><th>nip</th><th>nama</th><th>nim</th></tr><tr><td>D01</td><td>Elfina</td><td>2201</td></tr></table>' +
                '<p class="mini-note">NIM 2202 tidak punya tempat di baris yang sama.</p>' +
              "</div>" +
              '<div class="toggle-panel" data-toggle-panel="right" hidden>' +
                '<p class="tp-label">FK di tabel mahasiswa</p>' +
                '<div class="terminal"><pre>mahasiswa(nim PK, nama, nip_wali FK)\n                       ^\nmenunjuk ke dosen.nip</pre></div>' +
                '<p class="tp-why">Benar. FK ditaruh di sisi banyak: tiap mahasiswa menyimpan satu dosen wali. Dosen bisa punya banyak baris mahasiswa.</p>' +
                '<table class="mini-table"><tr><th>nim</th><th>nama</th><th>nip_wali</th></tr><tr><td>2201</td><td>Rani</td><td>D01</td></tr><tr><td>2202</td><td>Bima</td><td>D01</td></tr></table>' +
                '<p class="mini-note">Dua mahasiswa boleh menunjuk dosen yang sama.</p>' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="col" data-step="3">' +
            '<p class="col-label">Kalau N:M</p>' +
            '<div class="terminal">' +
              '<div class="terminal-bar"><i></i>N:M BUTUH TABEL JEMBATAN</div>' +
              "<pre>mengambil (\n  nim     FK → mahasiswa.nim,\n  kode_mk FK → mata_kuliah.kode_mk,\n  nilai   DECIMAL(5,2),\n  PK (nim, kode_mk)\n)</pre>" +
            "</div>" +
            '<p class="note">Atribut relasi <b>nilai</b> ikut tabel jembatan — bukan di mahasiswa, bukan di mata_kuliah.</p>' +
          "</div>" +
        "</div>" +
        '<p class="keyline" data-step="3">Aturan cepat: FK selalu di sisi banyak. N:M selalu butuh tabel baru. Atribut relasi ikut tabel jembatan.</p>'
    },
    {
      id: "intro-e",
      layout: "intro",
      accent: "green",
      kode: "E",
      title: "Apa itu Weak Entity?",
      lead: "",
      steps: 3,
      body: intro({
        topik: "Weak Entity",
        def: "Weak entity adalah entitas yang tidak punya atribut kunci unik sendiri, sehingga identitasnya berasal dari entitas pemilik.",
        poin: [
          "<b>Contoh: Nilai.</b> Tanpa pemiliknya, satu baris nilai tidak bisa dibedakan.",
          "<b>PK gabungan.</b> Kunci pemilik + kunci parsial jadi primary key bersama.",
          "<b>Garis ganda di ERD.</b> Persegi ganda = weak entity, elips putus-putus = kunci parsial.",
        ],
        nyata: ["Nilai ujian", "Budi dapat 85 di Basis Data"],
        db: ["PK gabungan", "nilai(nim, kode_mk, skor)"],
      }),
    },
    {
      id: "e-weak",
      layout: "split",
      accent: "blue",
      kode: "E",
      title: "Weak Entity",
      lead: "Entitas yang tidak punya identitas sendiri",
      steps: 3,
      body:
        '<div class="split e-split">' +
          '<div class="weak-diagram" data-step="1">' +
            WEAK_CHEN +
            '<p class="diagram-cap">Garis ganda = weak entity. Elips putus-putus = kunci parsial.</p>' +
          "</div>" +
          '<div class="col e-aside" data-step="2">' +
            '<ul class="weak-list">' +
              '<li><b>Tanpa PK mandiri</b><span>Nilai tidak punya kolom yang unik sendirian.</span></li>' +
              '<li><b>Kunci parsial</b><span>Unik hanya di dalam satu pemilik, bukan global.</span></li>' +
              '<li><b>Identifying relation</b><span>Relasi ke entitas kuat yang memberi identitas.</span></li>' +
              '<li><b>PK gabungan</b><span>Kunci entitas kuat + kunci parsial.</span></li>' +
            "</ul>" +
            '<div class="terminal">' +
              '<div class="terminal-bar"><i></i>HASIL MAPPING</div>' +
              "<pre>nilai (\n  nim     FK → mahasiswa.nim,\n  kode_mk FK → mata_kuliah.kode_mk,\n  PK (nim, kode_mk)\n)</pre>" +
            "</div>" +
          "</div>" +
        "</div>" +
        '<p class="keyline" data-step="3">PK-nya gabungan <b>(nim, kode_mk)</b>. Tanpa dua kunci itu, satu baris nilai tidak bisa dibedakan dari yang lain.</p>'
    },
    {
      id: "intro-f",
      layout: "intro",
      accent: "pink",
      kode: "F",
      title: "Penanganan Multivalue: Apa itu Multivalue?",
      lead: "",
      steps: 3,
      body: intro({
        tanya: "Penanganan Multivalue:",
        topik: "Multivalue",
        def: "Atribut multivalue adalah atribut yang dalam satu entitas bisa punya banyak nilai, sehingga tidak boleh disimpan di satu kolom.",
        poin: [
          "<b>Contoh: nomor telepon.</b> Satu mahasiswa bisa punya lebih dari satu nomor.",
          "<b>Melanggar 1NF.</b> Satu sel berisi daftar nilai = data tidak atomik.",
          "<b>Pindah ke tabel sendiri.</b> Tabel telepon(nim, nomor), satu baris per nomor.",
        ],
        nyata: ["Dua nomor HP", "0812… dan 0813… di satu orang"],
        db: ["Tabel telepon", "telepon(nim FK, nomor)"],
      }),
    },
    {
      id: "f-multivalue",
      layout: "demo",
      accent: "orange",
      kode: "F",
      title: "Penanganan Multivalue",
      lead: "Satu sel, dua nilai? Pisahkan tabelnya.",
      steps: 3,
      body:
        '<div class="split d-demo f-demo">' +
          '<div class="col">' +
            '<div class="toggle-row" data-step="1">' +
              '<button type="button" class="toggle-btn is-wrong" data-toggle="sebelum" aria-pressed="false">SEBELUM</button>' +
              '<button type="button" class="toggle-btn is-right" data-toggle="sesudah" aria-pressed="false">SESUDAH</button>' +
            "</div>" +
            '<div class="toggle-panels f-panels" data-step="2">' +
              '<div class="toggle-panel" data-toggle-panel="sebelum">' +
                '<p class="tp-label">Satu kolom, banyak nilai</p>' +
                '<table class="mini-table"><tr><th>nim</th><th>telepon</th></tr>' +
                  '<tr><td>0014</td><td class="bad-cell">0812…, 0813…</td></tr>' +
                  '<tr><td>0024</td><td>0857…</td></tr>' +
                "</table>" +
                '<p class="callout bad">Melanggar 1NF: satu sel isi dua nomor.</p>' +
              "</div>" +
              '<div class="toggle-panel" data-toggle-panel="sesudah" hidden>' +
                '<p class="tp-label">Tabel telepon terpisah</p>' +
                '<table class="mini-table"><tr><th>nim</th><th>nomor</th></tr>' +
                  '<tr><td>0014</td><td>0812…</td></tr>' +
                  '<tr><td>0014</td><td>0813…</td></tr>' +
                  '<tr><td>0024</td><td>0857…</td></tr>' +
                "</table>" +
                '<p class="callout good">Atomic, lolos 1NF. Satu baris satu nomor.</p>' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="col" data-step="3">' +
            '<p class="col-label">Skema hasil</p>' +
            '<div class="terminal">' +
              '<div class="terminal-bar"><i></i>TABEL BARU + FK</div>' +
              "<pre>telepon (\n  nim   FK → mahasiswa.nim,\n  nomor VARCHAR(16),\n  PK (nim, nomor)\n)</pre>" +
            "</div>" +
            '<p class="note">Tiap nomor jadi satu baris. Menambah nomor berarti menambah baris — bukan mengedit satu sel.</p>' +
          "</div>" +
        "</div>" +
        '<p class="keyline" data-step="3">Atribut multivalue tidak muat di satu kolom. Ia pindah ke tabel sendiri dengan FK balik ke pemiliknya.</p>'
    },
    {
      id: "intro-g",
      layout: "intro",
      accent: "green",
      kode: "G",
      title: "Kenapa Urutannya Penting?",
      lead: "",
      steps: 3,
      body: intro({
        topik: "Urutannya Penting",
        tanya: "Kenapa",
        def: "Lima langkah mapping berurutan karena foreign key baru bisa ditentukan setelah tabel tujuan dan primary key-nya ada.",
        poin: [
          "<b>Entitas dulu.</b> Tabel dan primary key dibentuk sebelum apa pun menunjuk ke sana.",
          "<b>Lalu atribut, relasi, N:M.</b> Tiap langkah butuh hasil langkah sebelumnya.",
          "<b>Terakhir cek.</b> Validasi atomic, PK, dan FK sebelum dipakai.",
        ],
        nyata: ["Urutan kerja", "Mahasiswa dulu, baru nilai menunjuk ke sana"],
        db: ["Skema final", "mahasiswa · mata_kuliah · mengambil"],
      }),
    },
    {
      id: "g-langkah",
      layout: "steps",
      accent: "green",
      kode: "G",
      title: "Urutan Kerja",
      lead: "Lima langkah, satu arah. Jangan dibalik.",
      steps: 5,
      body:
        '<ol class="flow flow-big">' +
          '<li class="flow-step" data-step="1"><span class="flow-no">1</span><div><strong>Entitas → tabel</strong><span>satu entitas kuat, satu tabel</span></div></li>' +
          '<li class="flow-step" data-step="2"><span class="flow-no">2</span><div><strong>Atribut → kolom</strong><span>komposit dipecah, multivalue dipisah</span></div></li>' +
          '<li class="flow-step" data-step="3"><span class="flow-no">3</span><div><strong>Relasi → foreign key</strong><span>1:1 di satu sisi, 1:N di sisi banyak</span></div></li>' +
          '<li class="flow-step" data-step="4"><span class="flow-no">4</span><div><strong>N:M → tabel jembatan</strong><span>dua FK jadi primary key gabungan</span></div></li>' +
          '<li class="flow-step" data-step="5"><span class="flow-no">5</span><div><strong>Cek ulang</strong><span>tiap kolom atomic, tiap baris punya identitas</span></div></li>' +
        "</ol>"
    },
    {
      id: "g-skema",
      layout: "schema",
      accent: "green",
      kode: "G",
      title: "Skema Akhir",
      lead: "Tiga tabel dari satu ERD. Ini yang di-query.",
      steps: 2,
      body:
        '<div class="schema-grid">' +
          '<div class="terminal" data-step="1">' +
            '<div class="terminal-bar"><i></i>SKEMA FINAL</div>' +
            "<pre>mahasiswa (\n  nim          CHAR(8)  PK,\n  nama         VARCHAR(60),\n  tanggal_lahir DATE,\n  jalan        VARCHAR(80),\n  kota         VARCHAR(40),\n  kode_pos     CHAR(5)\n)\n\nmata_kuliah (\n  kode_mk CHAR(6) PK,\n  nama_mk VARCHAR(60),\n  sks     INT\n)\n\nmengambil (\n  nim     FK → mahasiswa.nim,\n  kode_mk FK → mata_kuliah.kode_mk,\n  nilai   DECIMAL(5,2),\n  PK (nim, kode_mk)\n)</pre>" +
          "</div>" +
          '<div class="cheat" data-step="2">' +
            '<p class="col-label">Tabel contekan</p>' +
            '<table class="table-brutal cheat-table">' +
              '<thead><tr><th>Komponen ERD</th><th>Jadi</th></tr></thead>' +
              "<tbody>" +
                "<tr><td>Entitas kuat</td><td>tabel + PK</td></tr>" +
                "<tr><td>Atribut sederhana</td><td>kolom</td></tr>" +
                "<tr><td>Atribut komposit</td><td>kolom per bagian</td></tr>" +
                "<tr><td>Atribut multivalue</td><td>tabel baru + FK</td></tr>" +
                "<tr><td>Atribut turunan</td><td>tidak disimpan</td></tr>" +
                "<tr><td>Relasi 1:N</td><td>FK di sisi banyak</td></tr>" +
                "<tr><td>Relasi N:M</td><td>tabel jembatan</td></tr>" +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</div>"
    },
    {
      id: "closing",
      layout: "closing",
      accent: "green",
      kode: "",
      title: "MAPPING ERD",
      lead: "",
      steps: 3,
      body:
        '<section class="closing">' +
          '<div class="close-main">' +
            '<p class="cover-label" data-step="1">SELESAI</p>' +
            '<h2 class="close-title">MAPPING<br><span class="hl">ERD</span></h2>' +
            '<p class="close-lead" data-step="1">Dari gambar ke tabel yang siap di-query.</p>' +
          "</div>" +
          '<div class="close-rules">' +
            '<div class="rule" data-step="2"><span class="rule-no">01</span><b>Atomic</b><p>tiap kolom satu nilai</p></div>' +
            '<div class="rule" data-step="2"><span class="rule-no">02</span><b>Identitas</b><p>tiap baris punya PK</p></div>' +
            '<div class="rule" data-step="2"><span class="rule-no">03</span><b>Relasi</b><p>FK di sisi yang benar</p></div>' +
          "</div>" +
          '<div class="close-foot" data-step="3">' +
            '<p class="close-credit"><b>mpruy</b> · MNC University</p>' +
            '<p class="close-credit-sub">Elfina Maulid, S.Pd., M.Kom.</p>' +
            '<a class="close-link" href="https://ikinecro.github.io/materi-mapping-erd/">Versi materi lengkap →</a>' +
          "</div>" +
        "</section>"
    }
  ];
})();
