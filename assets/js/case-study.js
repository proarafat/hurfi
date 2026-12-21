/* Case-study pages and /projects/ cards: scroll reveal, hero parallax, auto-scrolling screenshots,
   lightbox, the custom video player, counters and card video previews. No libraries; prefers-reduced-motion respected. */
(function () {
  "use strict";
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var zh = /^zh/i.test(d.documentElement.lang || "");
  var T = zh
    ? { close: "关闭", prev: "上一张", next: "下一张", play: "播放", pause: "暂停", mute: "静音", unmute: "取消静音", full: "全屏", seek: "进度" }
    : { close: "Close", prev: "Previous", next: "Next", play: "Play", pause: "Pause", mute: "Mute", unmute: "Unmute", full: "Full screen", seek: "Seek" };
  var IO = "IntersectionObserver" in w;
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function svg(p) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + p + '"/></svg>'; }
  var I = {
    play: "M8 5v14l11-7z", pause: "M6 5h4v14H6zm8 0h4v14h-4z",
    vol: "M3 10v4h4l5 4V6L7 10H3zm13.5 2a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z",
    mute: "M3 10v4h4l5 4V6L7 10H3zm14.6 2 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z",
    full: "M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z"
  };

  /* ---------- reveal: the observer's first report says what is off screen; only that is hidden and later faded in,
     so nothing visible blinks and nothing is measured by hand (no forced layout at start) */
  if (!reduce && IO) {
    var seen = typeof WeakSet === "function" ? new WeakSet() : null;
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var el = e.target, first = seen && !seen.has(el);
        if (seen) seen.add(el);
        if (e.isIntersecting) { if (el.classList.contains("cx-pre")) el.classList.add("is-in"); ro.unobserve(el); }
        else if (first && e.boundingClientRect.top > 0) el.classList.add("cx-pre");
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$("[data-reveal]").forEach(function (el) { ro.observe(el); });
  }

  /* ---------- the video dialog lives in the video section in the HTML; move it to <main> at once. Inside a section it
     is caught by that section's rules: site.js marks off-screen sections .anim-off (all animations paused), so opening
     it from the hero froze its fade-in at opacity 0 (sound, no picture). <main> keeps the client's colour variables. */
  var vmEl = d.querySelector(".cx-vmodal"), mainEl = d.querySelector("main");
  if (vmEl && mainEl && vmEl.parentNode !== mainEl) mainEl.appendChild(vmEl);
  // warm up: the poster inside the closed dialog is lazy (never loads while hidden), so load it now; the video starts
  // buffering the moment the visitor points at, touches or tabs to a video link, before the click
  if (vmEl) {
    $$(".cx-poster img", vmEl).forEach(function (i) { i.loading = "eager"; });
    var warm = function (e) {
      var a = e.target.closest && e.target.closest("[data-vopen]"), v = vmEl.querySelector("video");
      if (!a || !v || v.getAttribute("data-warm")) return;
      v.setAttribute("data-warm", "1"); v.preload = "auto"; if (v.readyState === 0) v.load();
    };
    d.addEventListener("pointerover", warm, { passive: true });
    d.addEventListener("touchstart", warm, { passive: true });
    d.addEventListener("focusin", warm);
  }

  var later = w.requestIdleCallback || function (f) { return w.setTimeout(f, 200); };
  later(function () {

  /* ---------- hero parallax */
  var par = d.querySelector("[data-parallax]");
  if (par && !reduce) {
    var ticking = false;
    var upd = function () {
      ticking = false;
      var r = par.getBoundingClientRect();
      if (r.bottom < 0 || r.top > w.innerHeight) return;
      par.style.setProperty("--cx-par", Math.round(Math.max(-24, Math.min(24, -r.top * 0.08))) + "px");
    };
    w.addEventListener("scroll", function () { if (!ticking) { ticking = true; w.requestAnimationFrame(upd); } }, { passive: true });
  }

  /* ---------- screenshots that scroll themselves (stop for good once the visitor takes over) */
  $$("[data-autoscroll]").forEach(function (box) {
    var user = false, on = false, raf = 0, last = 0, pause = 0, dir = 1;
    var speed = +box.getAttribute("data-speed") || 70; // px per second
    function stop() { user = true; on = false; w.cancelAnimationFrame(raf); }
    function step(t) {
      if (!on || user) return;
      var dt = last ? Math.min(64, t - last) : 16; last = t;
      var max = box.scrollHeight - box.clientHeight;
      if (pause > 0) { pause -= dt; }
      else if (dir > 0) { box.scrollTop = Math.min(max, box.scrollTop + speed * dt / 1000); if (box.scrollTop >= max - 1) { dir = -1; pause = 1600; } }
      else { box.scrollTop = Math.max(0, box.scrollTop - speed * 4 * dt / 1000); if (box.scrollTop <= 0) { dir = 1; pause = 1800; } }
      raf = w.requestAnimationFrame(step);
    }
    // the wheel and touch scroll the page until the visitor clicks, taps or tabs into the screen (no scroll trap)
    function live() { stop(); box.classList.add("is-live"); }
    box.addEventListener("click", live);
    box.addEventListener("focus", live);
    box.addEventListener("keydown", stop);
    box.addEventListener("blur", function () { box.classList.remove("is-live"); });
    box.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && d.activeElement !== box) box.classList.remove("is-live"); });
    // drag to scroll with a mouse
    var dragY = 0, startTop = 0, dragging = false;
    box.addEventListener("pointerdown", function (e) {
      stop(); if (e.pointerType !== "mouse") return;
      dragging = true; dragY = e.clientY; startTop = box.scrollTop; box.classList.add("is-drag"); box.setPointerCapture(e.pointerId);
    });
    box.addEventListener("pointermove", function (e) { if (dragging) box.scrollTop = startTop - (e.clientY - dragY) * 1.6; });
    var end = function () { dragging = false; box.classList.remove("is-drag"); };
    box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
    if (reduce || !IO) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (user) return;
        if (e.isIntersecting && !on) { on = true; last = 0; pause = pause || 900; raf = w.requestAnimationFrame(step); }
        else if (!e.isIntersecting && on) { on = false; w.cancelAnimationFrame(raf); }
      });
    }, { threshold: 0.45 }).observe(box);
  });

  /* ---------- lightbox: [data-lb] buttons; data-lb-group links a set for previous / next */
  var lb, lbImg, lbBody, lbCap, lbPrev, lbNext, lbSet = [], lbAt = 0, lbFrom = null;
  function lbBuild() {
    lb = d.createElement("dialog"); lb.className = "cx-lb"; lb.setAttribute("aria-label", d.title);
    lb.innerHTML = '<div class="cx-lb-top"><p></p><button type="button" data-p aria-label="' + T.prev + '">‹</button><button type="button" data-n aria-label="' + T.next + '">›</button><button type="button" data-c aria-label="' + T.close + '">×</button></div><div class="cx-lb-body"><img alt=""></div>';
    d.body.appendChild(lb);
    lbImg = lb.querySelector("img"); lbBody = lb.querySelector(".cx-lb-body"); lbCap = lb.querySelector("p");
    lbPrev = lb.querySelector("[data-p]"); lbNext = lb.querySelector("[data-n]");
    lb.querySelector("[data-c]").addEventListener("click", function () { lb.close(); });
    lbPrev.addEventListener("click", function () { lbShow(lbAt - 1); });
    lbNext.addEventListener("click", function () { lbShow(lbAt + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target === lbBody) lb.close(); });
    lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") lbShow(lbAt - 1); if (e.key === "ArrowRight") lbShow(lbAt + 1); });
    lb.addEventListener("close", function () { lbImg.removeAttribute("src"); if (lbFrom) lbFrom.focus(); });
  }
  function lbShow(i) {
    if (!lbSet.length) return;
    lbAt = (i + lbSet.length) % lbSet.length;
    var b = lbSet[lbAt], img = b.querySelector("img"), alt = b.getAttribute("data-lb-alt") || (img ? img.alt : "");
    lbImg.src = b.getAttribute("data-lb"); lbImg.alt = alt;
    lbCap.textContent = alt;
    lbBody.classList.toggle("is-fit", b.getAttribute("data-lb-fit") !== "no");
    lbBody.scrollTop = 0;
    lbPrev.hidden = lbNext.hidden = lbSet.length < 2;
  }
  d.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lb]");
    if (!b || typeof HTMLDialogElement === "undefined") return;
    e.preventDefault();
    if (!lb) lbBuild();
    var g = b.getAttribute("data-lb-group");
    // the sliding rows repeat their items: copies (data-dup) open the matching original's place in the set
    lbSet = g ? $$('[data-lb-group="' + g + '"]:not([data-dup])') : [b];
    lbFrom = b;
    var at = lbSet.indexOf(b);
    for (var i = 0; at < 0 && i < lbSet.length; i++) if (lbSet[i].getAttribute("data-lb") === b.getAttribute("data-lb")) at = i;
    lbShow(Math.max(0, at));
    lb.showModal();
  });

  /* ---------- sliding gallery rows: move only while the section is on screen; the button pauses them all */
  var watchLoop = null; // set by the muted-loop block below; observes loop videos added by fill()
  // the HTML holds one copy of each row; the second copy (for a seamless loop) is added just before the section
  // comes near the screen: aria-hidden, out of the tab order, data-dup for the lightbox
  function fill(sec) {
    if (sec.getAttribute("data-filled") || reduce) return;
    sec.setAttribute("data-filled", "1");
    $$(".cx-track", sec).forEach(function (tr) {
      var f = d.createDocumentFragment();
      Array.prototype.slice.call(tr.children).forEach(function (li) {
        var c = li.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        $$("button", c).forEach(function (b) { b.setAttribute("data-dup", ""); b.setAttribute("tabindex", "-1"); });
        $$("video", c).forEach(function (v) { v.removeAttribute("data-on"); $$("source[data-src]", v).forEach(function (s) { s.removeAttribute("src"); }); });
        f.appendChild(c);
      });
      tr.appendChild(f);
      $$("video[data-loop]", tr).forEach(function (v) { if (watchLoop && !v.getAttribute("data-watched")) watchLoop(v); });
    });
  }
  $$("[data-mq]").forEach(function (sec) {
    if (IO) {
      var pre = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fill(sec); pre.disconnect(); } }, { rootMargin: "700px 0px" });
      pre.observe(sec);
      new IntersectionObserver(function (es) { if (es[0].isIntersecting) fill(sec); sec.classList.toggle("is-run", es[0].isIntersecting); }, { rootMargin: "80px 0px" }).observe(sec);
    } else { fill(sec); sec.classList.add("is-run"); }
    var t = sec.querySelector("[data-mq-toggle]");
    if (t) t.addEventListener("click", function () {
      var p = sec.classList.toggle("is-paused");
      t.setAttribute("aria-pressed", p ? "true" : "false");
      t.querySelector("span").textContent = t.getAttribute(p ? "data-play" : "data-pause");
    });
  });

  /* ---------- gallery tilt (fine pointers only) */
  if (!reduce && w.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".cx-tile button").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        b.style.setProperty("--ry", (x * 6).toFixed(2) + "deg"); b.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
      });
      b.addEventListener("pointerleave", function () { b.style.removeProperty("--rx"); b.style.removeProperty("--ry"); });
    });
  }

  /* ---------- muted loops in the gallery: play only while on screen */
  if (IO) {
    var lo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduce) {
          if (!v.getAttribute("data-on")) { $$("source[data-src]", v).forEach(function (s) { s.src = s.getAttribute("data-src"); }); v.load(); v.setAttribute("data-on", "1"); }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) v.pause();
      });
    }, { threshold: 0.3 });
    watchLoop = function (v) { v.setAttribute("data-watched", "1"); lo.observe(v); };
    $$("video[data-loop]").forEach(watchLoop);
  }

  /* ---------- the video opens in a dialog: [data-vopen] (the poster card and the hero's "watch" link) starts it with sound,
     closing pauses it. Without <dialog> support the links keep their own targets (the section, the MP4). */
  var vm = d.querySelector(".cx-vmodal");
  if (vm && typeof vm.showModal === "function") {
    var vbox = vm.querySelector("[data-player]"), vvid = vm.querySelector("video"), vFrom = null;
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-vopen]");
      if (!a) return;
      e.preventDefault();
      vFrom = a;
      vm.showModal();
      if (vbox.classList.contains("is-started")) { var p = vvid.play(); if (p && p.catch) p.catch(function () {}); }
      else vbox.querySelector(".cx-play").click();
    });
    vm.querySelector("[data-vclose]").addEventListener("click", function () { vm.close(); });
    vm.addEventListener("click", function (e) { if (e.target === vm) vm.close(); });
    vm.addEventListener("close", function () { vvid.pause(); if (d.fullscreenElement) d.exitFullscreen(); if (vFrom) vFrom.focus(); });
  }

  /* ---------- the video player: native <video> with a poster, a play button and small controls */
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  $$("[data-player]").forEach(function (box) {
    var v = box.querySelector("video"), btn = box.querySelector(".cx-play");
    if (!v || !btn) return;
    v.removeAttribute("controls");
    var bar = d.createElement("div"); bar.className = "cx-ctrl";
    bar.innerHTML = '<button type="button" data-pp aria-label="' + T.pause + '">' + svg(I.pause) + '</button><input class="cx-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="' + T.seek + '"><span class="cx-time">0:00 / 0:00</span><button type="button" data-m aria-label="' + T.mute + '">' + svg(I.vol) + '</button><button type="button" data-f aria-label="' + T.full + '">' + svg(I.full) + "</button>";
    box.appendChild(bar);
    var pp = bar.querySelector("[data-pp]"), seek = bar.querySelector(".cx-seek"), time = bar.querySelector(".cx-time"), mu = bar.querySelector("[data-m]"), fs = bar.querySelector("[data-f]");
    function sync() {
      var paused = v.paused;
      box.classList.toggle("is-paused", paused && box.classList.contains("is-started"));
      pp.innerHTML = svg(paused ? I.play : I.pause); pp.setAttribute("aria-label", paused ? T.play : T.pause);
    }
    function start() {
      box.classList.add("is-started");
      var p = v.play(); if (p && p.catch) p.catch(function () { box.classList.remove("is-started"); }); // blocked: the play button comes back
      pp.focus({ preventScroll: true });
    }
    function toggle() { if (!box.classList.contains("is-started")) return start(); if (v.paused) v.play(); else v.pause(); }
    btn.addEventListener("click", start);
    v.addEventListener("click", toggle);
    pp.addEventListener("click", toggle);
    v.addEventListener("play", sync); v.addEventListener("pause", sync); v.addEventListener("ended", sync);
    v.addEventListener("playing", function () { box.classList.add("is-playing"); });
    v.addEventListener("timeupdate", function () {
      if (v.duration) seek.value = Math.round(v.currentTime / v.duration * 1000);
      time.textContent = fmt(v.currentTime) + " / " + fmt(v.duration);
    });
    seek.addEventListener("input", function () { if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
    mu.addEventListener("click", function () { v.muted = !v.muted; mu.innerHTML = svg(v.muted ? I.mute : I.vol); mu.setAttribute("aria-label", v.muted ? T.unmute : T.mute); });
    fs.addEventListener("click", function () {
      if (d.fullscreenElement) d.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });
    box.addEventListener("keydown", function (e) {
      if (e.target === seek && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
      var k = e.key.toLowerCase();
      if ((k === " " && e.target === box) || k === "k") { e.preventDefault(); toggle(); }
      else if (k === "arrowright" && box.classList.contains("is-started")) { v.currentTime = Math.min(v.duration || 0, v.currentTime + 5); }
      else if (k === "arrowleft" && box.classList.contains("is-started")) { v.currentTime = Math.max(0, v.currentTime - 5); }
      else if (k === "m") mu.click();
      else if (k === "f") fs.click();
    });
    // leave the screen: pause
    if (IO) new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && !v.paused) v.pause(); }); }, { threshold: 0.2 }).observe(box);
  });

  /* ---------- counters: only plain figures the page already states; the final text is in the HTML */
  if (!reduce && IO) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, m = /^(\D*?)(\d{1,3}(?:,\d{3})+|\d+)(\D*)$/.exec(el.textContent.trim());
        if (!m) return;
        var end = +m[2].replace(/,/g, ""), comma = m[2].indexOf(",") > -1, final = el.textContent, t0 = 0, dur = 1400;
        if (end < 2) return;
        el.style.minWidth = el.getBoundingClientRect().width + "px";
        var tick = function (t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / dur), n = Math.round(end * (1 - Math.pow(1 - k, 3)));
          el.textContent = m[1] + (comma ? n.toLocaleString("en-US") : n) + m[3];
          if (k < 1) w.requestAnimationFrame(tick); else el.textContent = final;
        };
        w.requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    $$("[data-count]").forEach(function (el) { co.observe(el); });
  }

  }, { timeout: 2500 });

  /* ---------- /projects/ cards: a short muted preview while the pointer is over the card */
  if (w.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce) {
    $$("[data-preview]").forEach(function (m) {
      var a = m.closest("a") || m, v = null;
      a.addEventListener("pointerenter", function () {
        if (!v) {
          v = d.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("aria-hidden", "true"); v.preload = "auto";
          var base = m.getAttribute("data-preview");
          v.innerHTML = '<source src="' + base + '.webm" type="video/webm"><source src="' + base + '.mp4" type="video/mp4">';
          m.appendChild(v);
          v.addEventListener("playing", function () { m.classList.add("is-playing"); });
        }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      });
      a.addEventListener("pointerleave", function () { if (v) { v.pause(); m.classList.remove("is-playing"); } });
    });
  }
})();
