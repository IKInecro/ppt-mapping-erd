/* Data slide. Satu-satunya file yang perlu disentuh untuk revisi konten. */
(function () {
  "use strict";

  var MAP = [
    { kode: "A", accent: "yellow", judul: "Konsep Dasar", sub: "ERD → tabel", skema: "mahasiswa(nim PK)" },
    { kode: "B", accent: "blue", judul: "Entitas", sub: "1 entitas = 1 tabel", skema: "mahasiswa(nim PK)" },
    { kode: "C", accent: "pink", judul: "Atribut", sub: "4 jenis, 4 perlakuan", skema: "alamat → 3 kolom" },
    { kode: "D", accent: "yellow", judul: "Relasi", sub: "FK di sisi yang benar", skema: "1:N → fk di N" },
    { kode: "E", accent: "blue", judul: "Weak Entity", sub: "PK gabungan", skema: "PK(nim, kode_mk)" },
    { kode: "F", accent: "orange", judul: "Multivalue", sub: "Pisahkan tabel", skema: "telepon(nim, nomor)" },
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
      id: "map",
      layout: "map",
      accent: "yellow",
      kode: "PETA",
      title: "Tujuh Poin",
      lead: "Satu aturan per poin. Urutannya penting.",
      steps: 7,
      body: '<div class="map-grid">' + mapCards + "</div>"
    }
  ];
})();
