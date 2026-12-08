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
  var stackEl=document.querySelector(".stack");
  var stackCards=stackEl?Array.prototype.slice.call(stackEl.querySelectorAll(".stack-card")):[];
  function stackFx(){
    if(reduced||stackCards.length<2)return;
    var mobile=window.innerWidth<=760;
    var base=mobile?88:96,peek=mobile?10:16;
    var sr=stackEl.getBoundingClientRect();
    function visualTop(card,i){
      var natural=sr.top+card.offsetTop;
      var pinned=Math.max(natural,base+i*peek);
      return Math.min(pinned,sr.bottom-card.offsetHeight);
    }
    for(var i=0;i<stackCards.length-1;i++){
      var card=stackCards[i],next=stackCards[i+1];
      var p=(visualTop(card,i)+card.offsetHeight-visualTop(next,i+1))/card.offsetHeight;
      p=Math.max(0,Math.min(1,p));
      card.style.transform=p>0?"scale("+(1-0.05*p).toFixed(4)+")":"";
      card.style.filter=p>0?"brightness("+(1-0.22*p).toFixed(3)+")":"";
    }
  }
  window.addEventListener("resize",stackFx);

  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (prog) prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    manifesto();
    stackFx();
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

  var carousel=document.getElementById("svgCarousel");
  if(carousel){
    
    var carStage=document.getElementById("carStage"),
        carSlides=Array.prototype.slice.call(carStage.querySelectorAll(".car-slide")),
        carMeta=document.getElementById("carMeta"),
        carTitle=document.getElementById("carTitle"),
        carDesc=document.getElementById("carDesc"),
        carCount=document.getElementById("carCount"),
        carLb=document.getElementById("lightbox"),
        carN=carSlides.length,
        carIdx=0,carPos=0,carTimer=null,carMoving=false;
    function pad(v){return (v<10?"0":"")+v;}
    function carTitleOf(slide){
      var cap=slide.querySelector("figcaption");
      return cap?cap.textContent.trim():"";
    }
    function carPitch(){
      var gap=parseFloat(getComputedStyle(carousel).getPropertyValue("--car-gap"))||8;
      return carSlides[0].offsetWidth+gap;
    }
    
    function carRender(pos){
      var pitch=carPitch();
      carSlides.forEach(function(slide,j){
        var d=((j-pos)%carN+carN)%carN;
        if(d>carN/2)d-=carN;
        var ad=Math.abs(d),shown=ad<2.02;
        slide.style.visibility=shown?"visible":"hidden";
        slide.style.opacity=shown?"1":"0";
        slide.style.pointerEvents=shown?"auto":"none";
        slide.style.transform="translateX("+(d*pitch).toFixed(1)+"px) scale("+(1-0.02*Math.min(ad,1)).toFixed(3)+")";
        slide.style.filter="brightness("+(1-0.42*Math.min(ad,1)).toFixed(3)+") saturate("+(1-0.25*Math.min(ad,1)).toFixed(3)+")";
        slide.style.zIndex=String(10-Math.round(ad*2));
      });
    }
    function carSetMeta(idx){
      carTitle.textContent=carTitleOf(carSlides[idx]);
      carDesc.textContent=carSlides[idx].getAttribute("data-desc")||"";
      carCount.innerHTML="<b>"+pad(idx+1)+"</b> / "+pad(carN);
    }
    function carShow(idx){
      carIdx=((idx%carN)+carN)%carN;
      carPos=carIdx;
      carSlides.forEach(function(slide,j){
        var on=j===carIdx;
        slide.classList.toggle("is-current",on);
        slide.setAttribute("aria-hidden",on?"false":"true");
        slide.querySelector(".car-open").tabIndex=on?0:-1;
      });
      carRender(carPos);
      carSetMeta(carIdx);
      [-1,1,2].forEach(function(off){
        var img=carSlides[((carIdx+off)%carN+carN)%carN].querySelector("img");
        if(img&&img.loading==="lazy")img.loading="eager";
      });
    }
    function carHeld(){
      return document.hidden||(carLb&&carLb.classList.contains("open"));
    }
    function carAdvance(){
      if(carHeld()){carTimer=setTimeout(carAdvance,450);return;}
      var nextIdx=(carIdx+1)%carN;
      if(reduced){carShow(nextIdx);carSchedule();return;}
      
      carMoving=true;
      carMeta.classList.add("swapping");
      var from=carIdx,elapsed=0,last=null,swapped=false,dur=720;
      function frame(ts){
        if(last===null)last=ts;
        elapsed+=Math.min(ts-last,50);
        last=ts;
        var k=Math.min(1,elapsed/dur);
        var e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
        carPos=from+e;
        carRender(carPos);
        if(!swapped&&k>=.5){
          swapped=true;
          carSlides.forEach(function(slide,j){
            var on=j===nextIdx;
            slide.classList.toggle("is-current",on);
            slide.setAttribute("aria-hidden",on?"false":"true");
            slide.querySelector(".car-open").tabIndex=on?0:-1;
          });
          carSetMeta(nextIdx);
          carMeta.classList.remove("swapping");
        }
        if(k<1){requestAnimationFrame(frame);return;}
        carMoving=false;
        carShow(nextIdx);
        carSchedule();
      }
      requestAnimationFrame(frame);
    }
    function carSchedule(){
      clearTimeout(carTimer);
      carTimer=setTimeout(carAdvance,reduced?5200:2600);
    }
    window.addEventListener("resize",function(){if(!carMoving)carRender(carPos);});
    carShow(0);
    carSchedule();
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
