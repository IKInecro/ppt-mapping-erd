/* Data slide. Satu-satunya file yang perlu disentuh untuk revisi konten. */
(function () {
  "use strict";

  window.SLIDES = [
    {
      id: "placeholder-1",
      layout: "text",
      accent: "yellow",
      kode: "A",
      title: "Slide Satu",
      lead: "Placeholder sampai konten asli masuk.",
      body: "<p>Isi slide pertama.</p>",
      steps: 0
    },
    {
      id: "placeholder-2",
      layout: "text",
      accent: "blue",
      kode: "B",
      title: "Slide Dua",
      lead: "Placeholder dengan tiga step.",
      body: '<p data-step="1">satu</p><p data-step="2">dua</p><p data-step="3">tiga</p>',
      steps: 3
    },
    {
      id: "placeholder-3",
      layout: "text",
      accent: "green",
      kode: "C",
      title: "Slide Tiga",
      lead: "Slide sementara untuk menguji step habis.",
      body: "<p>Slide terakhir sementara.</p>",
      steps: 0
    }
  ];
})();
