/* Runtime deck: scaling stage, render slide, navigasi. */
(function () {
  "use strict";

  var stage = document.getElementById("stage");
  var slideEl = document.getElementById("slide");
  var slideNo = document.getElementById("slideNo");
  var barFill = document.getElementById("barFill");
  var stepDots = document.getElementById("stepDots");
  var live = document.getElementById("live");
  var slides = window.SLIDES;
  var total = slides.length;

  function play() {
    /* SFX menyusul di Task 11. */
  }

  function fit() {
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = "scale(" + scale + ")";
    stage.style.left = (window.innerWidth - 1920 * scale) / 2 + "px";
    stage.style.top = (window.innerHeight - 1080 * scale) / 2 + "px";
  }

  function hashIndex() {
    var n = parseInt(location.hash.slice(2), 10);
    if (isNaN(n) || n < 1) return 0;
    if (n > total) return total - 1;
    return n - 1;
  }

  function applyStep() {
    var nodes = slideEl.querySelectorAll("[data-step]");
    for (var i = 0; i < nodes.length; i++) {
      var n = Number(nodes[i].dataset.step);
      nodes[i].classList.toggle("is-hidden", n > DECK.step);
    }
    var dots = stepDots.children;
    for (var d = 0; d < dots.length; d++) {
      dots[d].classList.toggle("is-on", d === DECK.step);
    }
  }

  function render(i) {
    i = Math.max(0, Math.min(total - 1, i));
    var slide = slides[i];
    DECK.index = i;
    DECK.step = 0;

    var head = slide.layout === "cover" || slide.layout === "closing"
      ? ""
      : '<div class="slide-head">' +
          (slide.kode ? '<span class="slide-label">' + slide.kode + "</span>" : "") +
          '<h1 class="slide-title">' + slide.title + "</h1>" +
          (slide.lead ? '<p class="slide-lead">' + slide.lead + "</p>" : "") +
        "</div>";
    slideEl.dataset.layout = slide.layout;
    slideEl.innerHTML = head + slide.body;
    slideNo.textContent =
      String(i + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0");
    barFill.style.width = ((i + 1) / total) * 100 + "%";
    stage.style.setProperty("--accent", "var(--" + slide.accent + ")");
    stepDots.hidden = slide.steps === 0;
    stepDots.innerHTML = "";
    for (var d = 0; d < slide.steps; d++) {
      var dot = document.createElement("span");
      dot.className = "step-dot";
      stepDots.appendChild(dot);
    }
    document.body.dataset.slide = slide.id;
    live.textContent = "Slide " + (i + 1) + " dari " + total + ": " + slide.title;
    applyStep();

    var hash = "#/" + (i + 1);
    if (location.hash !== hash) location.hash = hash;
  }

  function go(i) {
    render(i);
  }

  function next() {
    var slide = slides[DECK.index];
    if (DECK.step < slide.steps) {
      DECK.step++;
      applyStep();
    } else if (DECK.index < total - 1) {
      render(DECK.index + 1);
    }
  }

  function prev() {
    if (DECK.step > 0) {
      DECK.step--;
      applyStep();
    } else if (DECK.index > 0) {
      render(DECK.index - 1);
      DECK.step = slides[DECK.index].steps;
      applyStep();
    }
  }

  var DECK = (window.DECK = { index: 0, step: 0, go: go, next: next, prev: prev });

  window.addEventListener("resize", fit);
  window.addEventListener("hashchange", function () {
    var i = hashIndex();
    if (i !== DECK.index) render(i);
  });

  function showInfo(el) {
    var cap = slideEl.querySelector("[data-demo-cap]");
    if (cap && el.dataset.info) cap.textContent = el.dataset.info;
    var hot = slideEl.querySelectorAll(".hot");
    for (var i = 0; i < hot.length; i++) hot[i].classList.remove("is-active");
    el.classList.add("is-active");
  }

  function setToggle(btn) {
    var key = btn.dataset.toggle;
    var buttons = slideEl.querySelectorAll(".toggle-btn");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", buttons[i] === btn ? "true" : "false");
    }
    var panels = slideEl.querySelectorAll("[data-toggle-panel]");
    for (var j = 0; j < panels.length; j++) {
      panels[j].hidden = panels[j].dataset.togglePanel !== key;
    }
  }

  document.addEventListener("click", function (e) {
    var hot = e.target.closest(".hot");
    if (hot) showInfo(hot);
    var toggle = e.target.closest(".toggle-btn");
    if (toggle) setToggle(toggle);
  });

  document.addEventListener("keydown", function (e) {
    var key = e.key;
    if ((key === " " || key === "Enter") && e.target.closest(".hot")) {
      e.preventDefault();
      showInfo(e.target.closest(".hot"));
      return;
    }
    if ((key === " " || key === "Enter") && e.target.closest(".toggle-btn")) {
      e.preventDefault();
      setToggle(e.target.closest(".toggle-btn"));
      return;
    }
    if (key === "ArrowRight" || key === "PageDown" || key === " " || key === "Enter") {
      e.preventDefault();
      next();
    } else if (key === "ArrowLeft" || key === "PageUp") {
      e.preventDefault();
      prev();
    } else if (key === "Home") {
      e.preventDefault();
      render(0);
    } else if (key === "End") {
      e.preventDefault();
      render(total - 1);
    }
  });

  fit();
  render(location.hash ? hashIndex() : 0);
})();
