(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var loader = document.getElementById("loader"), bar = document.getElementById("loadBar"), pct = document.getElementById("loadPct");
  function ready() {
    document.body.classList.add("ready");
    if (loader) { loader.classList.add("done"); setTimeout(function () { if (loader.parentNode) loader.remove(); }, 1000); }
  }
  if (reduced) { ready(); }
  else {
    var t0 = performance.now();
    (function tick(now) {
      var p = Math.min(100, Math.round((now - t0) / 9));
      if (bar) bar.style.width = p + "%";
      if (pct) pct.textContent = p + "%";
      if (p < 100) requestAnimationFrame(tick); else setTimeout(ready, 180);
    })(t0);
    setTimeout(ready, 2600);
  }

  var track = document.getElementById("marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;

  var prog = document.getElementById("progress");
  var man = document.getElementById("manifestoText"), words = [];
  if (man) {
    var acc = { "automation,": 1, "precision,": 1 };
    man.innerHTML = man.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="w' + (acc[w] ? " acc" : "") + '">' + w + "</span>";
    }).join(" ");
    words = Array.prototype.slice.call(man.querySelectorAll(".w"));
  }
  function manifesto() {
    if (!words.length || reduced) { words.forEach(function (w) { w.classList.add("lit"); }); return; }
    var r = man.getBoundingClientRect(), vh = window.innerHeight;
    var k = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.75)));
    var lit = Math.round(k * words.length);
    words.forEach(function (w, i) { w.classList.toggle("lit", i < lit); });
  }
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (prog) prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    manifesto();
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var end = +e.target.getAttribute("data-count"), start = null;
      if (reduced) { e.target.textContent = end; return; }
      function step(ts) {
        if (!start) start = ts;
        var k = Math.min(1, (ts - start) / 1400);
        e.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-count]").forEach(function (el) { cio.observe(el); });

  manifesto(); onScroll();

  var portrait = document.getElementById("portrait");
  if (portrait && !reduced && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.querySelector(".hero").addEventListener("mousemove", function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 18, y = (e.clientY / window.innerHeight - 0.5) * 12;
      portrait.style.translate = (-x) + "px " + (-y) + "px";
    });
  }

  var cur = document.getElementById("cursor"), ring = document.getElementById("cursorRing");
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    var mx = window.innerWidth / 2, my = window.innerHeight / 2, rx = mx, ry = my;
    window.addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; if (cur) { cur.style.left = mx + "px"; cur.style.top = my + "px"; } });
    (function loop() { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; if (ring) { ring.style.left = rx + "px"; ring.style.top = ry + "px"; } requestAnimationFrame(loop); })();
    document.querySelectorAll("[data-hover], a, button").forEach(function (el) {
      el.addEventListener("mouseenter", function () { if (ring) ring.classList.add("big"); });
      el.addEventListener("mouseleave", function () { if (ring) ring.classList.remove("big"); });
    });
  }

  var toggle = document.getElementById("navToggle"), links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  var navAnchors = document.querySelectorAll(".navlinks a[href^='#']");
  var sections = Array.prototype.slice.call(navAnchors).map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navAnchors.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { secIO.observe(s); });
  }

  var toTop = document.getElementById("toTop");
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); });
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  document.querySelectorAll(".video-tile").forEach(function (tile) {
    var video = tile.querySelector("video");
    if (!video) return;
    tile.addEventListener("mouseenter", function () {
      if (reduced) return;
      var p = video.play();
      if (p) p.catch(function () {});
      tile.classList.add("playing");
    });
    tile.addEventListener("mouseleave", function () {
      video.pause();
      try { video.currentTime = 0; } catch (e) {}
      tile.classList.remove("playing");
    });
  });

  var vlb = document.getElementById("videoLightbox");
  var vVideo = document.getElementById("vVideo"), vCaption = document.getElementById("vCaption"), vFrame = document.getElementById("vFrame");
  var vPrev = document.getElementById("vPrev"), vNext = document.getElementById("vNext");
  var vList = [], vIndex = 0;
  function vLoad() {
    var tile = vList[vIndex];
    if (!tile) return;
    var src = tile.querySelector("video").getAttribute("src");
    var label = tile.querySelector(".video-label");
    vVideo.src = src;
    vVideo.load();
    vCaption.textContent = label ? label.textContent : "";
    var multi = vList.length > 1;
    vPrev.style.display = multi ? "" : "none";
    vNext.style.display = multi ? "" : "none";
  }
  function vOpen(tiles, index) {
    vList = tiles; vIndex = index; vLoad();
    vlb.hidden = false;
    document.body.style.overflow = "hidden";
    var p = vVideo.play();
    if (p) p.catch(function () {});
  }
  function vClose() {
    vVideo.pause();
    vVideo.removeAttribute("src");
    vVideo.load();
    vlb.hidden = true;
    document.body.style.overflow = "";
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  }
  function vStep(dir) {
    vIndex = (vIndex + dir + vList.length) % vList.length;
    vLoad();
    var p = vVideo.play();
    if (p) p.catch(function () {});
  }
  if (vlb) {
    document.querySelectorAll(".gallery-videos").forEach(function (gal) {
      var tiles = Array.prototype.slice.call(gal.querySelectorAll(".video-tile"));
      tiles.forEach(function (tile, i) { tile.addEventListener("click", function () { vOpen(tiles, i); }); });
    });
    document.getElementById("vClose").addEventListener("click", vClose);
    document.getElementById("vBackdrop").addEventListener("click", vClose);
    vPrev.addEventListener("click", function (e) { e.stopPropagation(); vStep(-1); });
    vNext.addEventListener("click", function (e) { e.stopPropagation(); vStep(1); });
    document.getElementById("vFull").addEventListener("click", function () {
      if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen().catch(function () {}); }
      else if (vFrame.requestFullscreen) vFrame.requestFullscreen().catch(function () {});
      else if (vVideo.requestFullscreen) vVideo.requestFullscreen().catch(function () {});
    });
  }

  var adsToggle = document.getElementById("adsToggle"), adsCollapse = document.getElementById("adsCollapse");
  if (adsToggle && adsCollapse) {
    var adsLabel = adsToggle.querySelector(".ads-toggle-text");
    adsToggle.addEventListener("click", function () {
      var open = adsCollapse.classList.toggle("open");
      adsToggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (adsLabel) adsLabel.textContent = open ? "Show less" : "Show all 16 designs";
    });
  }

  var lb = document.getElementById("lightbox"), lbImg = document.getElementById("lbImg"), lbCap = document.getElementById("lbCap"), lbCloseBtn = document.getElementById("lbClose"), lastFocus = null;
  function openLb(src, cap) {
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = cap;
    lbCap.textContent = cap;
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
    lbCloseBtn.focus();
  }
  function closeLb() {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    lbImg.removeAttribute("src");
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll("[data-lightbox]").forEach(function (el) {
    el.addEventListener("click", function () { openLb(el.getAttribute("data-lightbox"), el.getAttribute("data-caption")); });
  });
  if (lb) {
    lbCloseBtn.addEventListener("click", closeLb);
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (lb && lb.classList.contains("open")) closeLb();
    else if (vlb && !vlb.hidden) vClose();
  });
  document.addEventListener("keydown", function (e) {
    if (!vlb || vlb.hidden) return;
    if (e.key === "ArrowLeft") vStep(-1);
    else if (e.key === "ArrowRight") vStep(1);
  });

  function setStat(key, value) {
    document.querySelectorAll('[data-github="' + key + '"]').forEach(function (el) { el.textContent = value; });
  }
  fetch("https://api.github.com/users/gegelo070903")
    .then(function (res) { if (!res.ok) throw new Error("GitHub API " + res.status); return res.json(); })
    .then(function (data) {
      if (typeof data.public_repos === "number") setStat("public_repos", data.public_repos);
      if (typeof data.followers === "number") setStat("followers", data.followers);
    })
    .catch(function () {});
})();
