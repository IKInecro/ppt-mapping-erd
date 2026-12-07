/* Runtime deck: scaling stage, render slide, navigasi. */
(function () {
  "use strict";

  var stage = document.getElementById("stage");
  var slideEl = document.getElementById("slide");
  var slideNo = document.getElementById("slideNo");
  var barFill = document.getElementById("barFill");
  var live = document.getElementById("live");
  var slides = window.SLIDES;

  function play() {
    /* SFX menyusul di Task 11. */
  }

  function fit() {
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = "scale(" + scale + ")";
    stage.style.left = (window.innerWidth - 1920 * scale) / 2 + "px";
    stage.style.top = (window.innerHeight - 1080 * scale) / 2 + "px";
  }

  function render(i) {
    var slide = slides[i];
    if (!slide) return;
    slideEl.innerHTML =
      '<p class="kode">' + slide.kode + "</p>" +
      "<h1>" + slide.title + "</h1>" +
      "<p>" + slide.lead + "</p>" +
      slide.body;
    slideNo.textContent =
      String(i + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    barFill.style.width = ((i + 1) / slides.length) * 100 + "%";
    stage.style.setProperty("--accent", "var(--" + slide.accent + ")");
    live.textContent = "Slide " + (i + 1) + " dari " + slides.length + ": " + slide.title;
  }

  window.DECK = { index: 0, step: 0, play: play };

  window.addEventListener("resize", fit);
  fit();
  render(0);
})();
