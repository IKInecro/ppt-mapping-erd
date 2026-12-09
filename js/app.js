/* Runtime deck: scaling stage, render slide, navigasi. */
(function () {
  "use strict";

  var stage = document.getElementById("stage");
  var slideEl = document.getElementById("slide");
  var slideNo = document.getElementById("slideNo");
  var barFill = document.getElementById("barFill");
  var stepDots = document.getElementById("stepDots");
  var live = document.getElementById("live");
  var btnSfx = document.getElementById("btnSfx");
  var btnHelp = document.getElementById("btnHelp");
  var btnFull = document.getElementById("btnFull");
  var btnFontDown = document.getElementById("btnFontDown");
  var btnFontUp = document.getElementById("btnFontUp");
  var fsVal = document.getElementById("fsVal");
  var tipEl = document.getElementById("tip");
  var help = document.getElementById("help");
  var helpClose = document.getElementById("btnHelpClose");
  var slides = window.SLIDES;
  var total = slides.length;

  function storeGet(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function storeSet(key, value) {
    if (storeGet(key, null) === value) return;
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* mode privat atau storage diblokir: status cukup hilang */
    }
  }

  var FS = ["0.85", "1", "1.15", "1.3", "1.5"];
  var fsIndex = parseInt(storeGet("ppt.fs", "1"), 10);
  if (isNaN(fsIndex)) fsIndex = Number(document.documentElement.dataset.fs || 1);
  if (isNaN(fsIndex)) fsIndex = 1;
  fsIndex = Math.max(0, Math.min(FS.length - 1, fsIndex));

  function setFont(i, persist) {
    i = Math.max(0, Math.min(FS.length - 1, i));
    fsIndex = i;
    stage.style.setProperty("--fs", String(FS[i]));
    document.documentElement.dataset.fs = i;
    fsVal.textContent = Math.round(Number(FS[i]) * 100) + "%";
    btnFontDown.disabled = i === 0;
    btnFontUp.disabled = i === FS.length - 1;
    btnFontUp.setAttribute("aria-label", "Perbesar ukuran teks (sekarang " + Math.round(Number(FS[i]) * 100) + "%)");
    btnFontDown.setAttribute("aria-label", "Perkecil ukuran teks (sekarang " + Math.round(Number(FS[i]) * 100) + "%)");
    if (persist) storeSet("ppt.fs", String(i));
    DECK.fs = i;
    fitSide();
    hideTip();
  }

  var SOUNDS = {
    select: "assets/sfx/pilih.wav",
    back: "assets/sfx/batal.wav",
    page: "assets/sfx/ganti-halaman.wav",
    open: "assets/sfx/mau-ini.wav",
  };
  var sfxOn = storeGet("ppt.sfx", "on") !== "off";

  function play(name) {
    if (!sfxOn || !SOUNDS[name]) return;
    try {
      var a = new Audio(SOUNDS[name]);
      a.volume = 0.35;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {
      /* audio diblokir browser: diam saja */
    }
  }

  function syncSfx() {
    btnSfx.innerHTML = 'SFX<span class="sfx-dot" aria-hidden="true"></span>';
    btnSfx.setAttribute("aria-pressed", String(sfxOn));
    btnSfx.setAttribute("aria-label", sfxOn ? "Matikan efek suara" : "Nyalakan efek suara");
  }

  function toggleSfx() {
    sfxOn = !sfxOn;
    storeSet("ppt.sfx", sfxOn ? "on" : "off");
    syncSfx();
    if (sfxOn) play("select");
  }

  function goFullscreen() {
    try {
      var el = document.documentElement;
      var fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (fn) {
        var p = fn.call(el);
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {
      /* fullscreen tidak tersedia: abaikan */
    }
  }

  var helpReturnTo = null;

  function openHelp() {
    if (!help.hidden) return;
    helpReturnTo = document.activeElement;
    help.hidden = false;
    play("open");
    helpClose.focus();
  }

  function closeHelp() {
    if (help.hidden) return;
    help.hidden = true;
    play("back");
    if (helpReturnTo && helpReturnTo !== document.body) helpReturnTo.focus();
    else btnHelp.focus();
    helpReturnTo = null;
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

  /* Peta: dua keadaan, cukup ditandai kelas (ukuran di CSS, px kanvas):
     - poin dibahas: kartu A-G di kotak kiri 46%; modal kanan 50/50
       (ilustrasi 7 poin di atas, QR thumbnail di bawah).
     - slide terakhir (step terakhir): kartu pindah ke kanan bawah, QR jadi
       kartu besar 35% kanvas, ilustrasi 7 poin jadi strip di bawah QR.
     Tidak ada transisi ukuran gambar: QR membesar saat masih tersembunyi. */
  function fitSide() {
    var side = slideEl.querySelector(".map-side");
    if (!side) return;
    var box = side.parentElement.querySelector(".map-grid");
    var qr = side.querySelector(".map-qr");
    var big = DECK.step >= slides[DECK.index].steps;
    side.classList.toggle("is-big", big);
    qr.classList.toggle("is-big", big);
    box.classList.toggle("is-compact", big);
    if (!big) {
      /* QR thumbnail dikecilkan supaya ilustrasi 7 poin tetap dominan;
         batas 320px = ~17% kanvas, masih terbaca. */
      var H = side.clientHeight;
      var px = Math.min(320, Math.round(H * 0.4));
      side.style.setProperty("--qr", px + "px");
    } else {
      side.style.removeProperty("--qr");
    }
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
    fitSide();
  }

  var booted = false;
  var selfHash = "";

  function render(i) {
    hideTip();
    i = Math.max(0, Math.min(total - 1, i));
    var slide = slides[i];
    var changed = DECK.index !== i;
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
    stage.dataset.accent = slide.accent;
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
    if (location.hash !== hash) {
      selfHash = hash;
      location.hash = hash;
    } else {
      selfHash = hash;
    }

    if (booted && changed) play("page");
    booted = true;
  }

  function go(i) {
    render(i);
  }

  function next() {
    hideTip();
    var slide = slides[DECK.index];
    if (DECK.step < slide.steps) {
      DECK.step++;
      applyStep();
      play("select");
    } else if (DECK.index < total - 1) {
      render(DECK.index + 1);
    }
  }

  function prev() {
    hideTip();
    if (DECK.step > 0) {
      DECK.step--;
      applyStep();
      play("back");
    } else if (DECK.index > 0) {
      render(DECK.index - 1);
      DECK.step = slides[DECK.index].steps;
      applyStep();
    }
  }

  var DECK = (window.DECK = {
    index: 0,
    step: 0,
    fs: fsIndex,
    fsLevels: FS.slice(),
    tipHost: null,
    go: go,
    next: next,
    prev: prev,
    setFont: setFont,
    hideTip: hideTip,
  });

  window.addEventListener("resize", function () {
    fit();
    fitSide();
    if (DECK.tipHost) positionTip(DECK.tipHost);
  });
  window.addEventListener("hashchange", function () {
    if (location.hash === selfHash) return;
    selfHash = "";
    render(hashIndex());
  });

  var TIP_HOSTS = ".hot, .tip-host";
  var TIP_MARGIN = 24;
  var TIP_GAP = 14;

  function tipOpen() {
    return !tipEl.hidden;
  }

  function showTip(el) {
    var body = el.dataset.info || "";
    if (!body) return;
    tipEl.querySelector(".tip-judul").textContent = el.getAttribute("aria-label") || "";
    tipEl.querySelector(".tip-isi").textContent = body;
    var hosts = slideEl.querySelectorAll(TIP_HOSTS);
    for (var i = 0; i < hosts.length; i++) {
      var on = hosts[i] === el;
      hosts[i].setAttribute("aria-expanded", String(on));
      hosts[i].classList.toggle("is-active", on);
    }
    tipEl.hidden = false;
    positionTip(el);
    DECK.tipHost = el;
  }

  function hideTip() {
    if (tipOpen()) tipEl.hidden = true;
    var hosts = slideEl.querySelectorAll(TIP_HOSTS);
    for (var i = 0; i < hosts.length; i++) {
      hosts[i].setAttribute("aria-expanded", "false");
      hosts[i].classList.remove("is-active");
    }
    DECK.tipHost = null;
  }

  function positionTip(el) {
    var s = stage.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    /* stage di-scale CSS, jadi ukuran layar dibagi skala agar cocok dengan piksel stage */
    var k = s.width / 1920 || 1;
    var tw = tipEl.offsetWidth;
    var th = tipEl.offsetHeight;
    var top = (r.bottom - s.top) / k + TIP_GAP;
    var place = "bottom";
    if (top + th > s.height / k - TIP_MARGIN) {
      var up = (r.top - s.top) / k - th - TIP_GAP;
      if (up >= TIP_MARGIN) {
        top = up;
        place = "top";
      }
    }
    top = Math.max(TIP_MARGIN, Math.min(top, s.height / k - th - TIP_MARGIN));
    var centerX = (r.left - s.left + r.width / 2) / k;
    var left = centerX - tw / 2;
    left = Math.max(TIP_MARGIN, Math.min(left, s.width / k - tw - TIP_MARGIN));
    var arrowX = Math.max(16, Math.min(centerX - left, tw - 16));
    tipEl.dataset.place = place;
    tipEl.style.setProperty("--arrow-x", arrowX + "px");
    tipEl.style.top = top + "px";
    tipEl.style.left = left + "px";
  }

  function setToggle(btn) {
    hideTip();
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
    var host = e.target.closest(TIP_HOSTS);
    if (host && slideEl.contains(host)) {
      showTip(host);
    } else if (tipOpen() && !e.target.closest("#tip") && !slideEl.contains(e.target)) {
      /* di luar slide & di luar tip: tutup. Tap lain di dalam slide (mis. <svg>
         yang jadi target sentuhan) tidak menutup, supaya tap pembuka tidak membatalkan dirinya. */
      hideTip();
    }
    var toggle = e.target.closest(".toggle-btn");
    if (toggle) setToggle(toggle);
  });

  btnFontDown.addEventListener("click", function () {
    setFont(DECK.fs - 1, true);
  });
  btnFontUp.addEventListener("click", function () {
    setFont(DECK.fs + 1, true);
  });
  btnSfx.addEventListener("click", toggleSfx);
  btnHelp.addEventListener("click", openHelp);
  btnFull.addEventListener("click", goFullscreen);
  helpClose.addEventListener("click", closeHelp);
  help.addEventListener("click", function (e) {
    if (e.target === help) closeHelp();
  });
  help.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    var focusable = help.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])");
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener("keydown", function (e) {
    var key = e.key;

    if (key === "Escape") {
      if (!help.hidden) {
        e.preventDefault();
        closeHelp();
      } else if (tipOpen()) {
        e.preventDefault();
        hideTip();
      }
      return;
    }
    if (key === "?" || (key === "/" && e.shiftKey)) {
      e.preventDefault();
      openHelp();
      return;
    }
    if (!help.hidden && (key === "+" || key === "=" || key === "-" || key === "_" || key === "0")) return;
    if ((key === "+" || key === "=") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      setFont(DECK.fs + 1, true);
      return;
    }
    if ((key === "-" || key === "_") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      setFont(DECK.fs - 1, true);
      return;
    }
    if (key === "0" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      setFont(1, true);
      return;
    }

    if ((key === "s" || key === "S") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      toggleSfx();
      return;
    }
    if ((key === "f" || key === "F") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      goFullscreen();
      return;
    }

    if ((key === " " || key === "Enter") && e.target.closest(TIP_HOSTS)) {
      e.preventDefault();
      var hostEl = e.target.closest(TIP_HOSTS);
      if (hostEl.classList.contains("is-active")) hideTip();
      else showTip(hostEl);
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

  syncSfx();
  setFont(fsIndex);
  fit();
  render(location.hash ? hashIndex() : 0);
})();
