/* Projects page: the hero shows one client at a time, project panels stack and their websites scroll with the page,
   and report numbers count up. No library. Without JS, or with "reduce motion" on, the page is complete and still. */
(function () {
  var hero = document.querySelector(".pjx-hero");
  if (!hero) return;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- hero */
  var names = all(".pjx-names a", hero), screens = all(".pjx-screen", hero), btn = hero.querySelector(".pjx-pause");
  var now = 0, timer = 0, playing = !still, visible = true, held = false;
  function show(i) {
    if (i === now) return;
    screens.forEach(function (s, n) {
      s.classList.toggle("was-on", n === now);
      s.classList.toggle("is-on", n === i);
    });
    names.forEach(function (a, n) { a.classList.toggle("is-on", n === i); });
    hero.style.setProperty("--bg", names[i].getAttribute("data-bg"));
    hero.style.setProperty("--ink", names[i].getAttribute("data-ink"));
    now = i;
    ready(i + 1);
  }
  function ready(i) { var im = screens[i % screens.length].querySelector("img"); im.loading = "eager"; return im; }
  function next() {
    clearTimeout(timer);
    if (!playing || !visible || held || document.hidden) return;
    timer = setTimeout(function () {
      var i = (now + 1) % names.length, im = ready(i);
      if (im.complete) show(i);
      next();
    }, 3400);
  }
  names.forEach(function (a, i) {
    a.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { held = true; ready(i); show(i); next(); } });
    a.addEventListener("focus", function () { held = true; ready(i); show(i); next(); });
    a.addEventListener("blur", function () { held = false; next(); });
  });
  hero.querySelector(".pjx-names").addEventListener("pointerleave", function () { held = false; next(); });
  document.addEventListener("visibilitychange", next);
  if (!still) {
    btn.hidden = false;
    btn.addEventListener("click", function () {
      playing = !playing;
      btn.textContent = btn.getAttribute(playing ? "data-pause" : "data-play");
      next();
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; next(); }).observe(hero);
    var begin = function () { ready(1); next(); };
    if (document.readyState === "complete") begin(); else addEventListener("load", begin);
  }

  if (still) return;

  /* ---------- panels: the website in each panel scrolls with the page; a covered panel steps back */
  var list = document.querySelector(".pjx-panels"), panels = all(".pjx-panel", list).map(function (li) {
    return { li: li, card: li.firstElementChild, img: li.querySelector("[data-pjx-scroll]") };
  });
  var stacked = matchMedia("(min-width: 1100px) and (min-height: 720px)"), TOP = 84, GAP = 40, queued = false;
  var clamp = function (n) { return n < 0 ? 0 : n > 1 ? 1 : n; };
  function draw() {
    queued = false;
    var vh = innerHeight, box = list.getBoundingClientRect();
    if (box.top > vh * 1.5 || box.bottom < -vh) return;
    var step = panels[0].li.offsetHeight + GAP;
    // read first, then write
    var todo = panels.map(function (p, i) {
      var top = stacked.matches ? box.top + i * step : p.li.getBoundingClientRect().top, h = p.li.offsetHeight;
      var seen = clamp((vh * 0.75 - top) / (vh * 0.75 - TOP + (stacked.matches ? step * 0.8 : h * 0.6)));
      var covered = stacked.matches && i < panels.length - 1 ? clamp((TOP - top) / step) : 0;
      return { y: -seen * Math.max(0, Math.min(p.img.offsetHeight - p.img.parentNode.offsetHeight, p.img.parentNode.offsetHeight * 2.4)), s: 1 - covered * 0.07 };
    });
    todo.forEach(function (t, i) {
      panels[i].img.style.transform = "translate3d(0," + t.y.toFixed(1) + "px,0)";
      panels[i].card.style.transform = t.s === 1 ? "" : "scale(" + t.s.toFixed(4) + ")";
    });
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  ask();

  /* ---------- report numbers count up once */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, full = el.textContent, n = parseInt(full.replace(/\D/g, ""), 10), t0 = performance.now();
        (function run(t) {
          var k = clamp((t - t0) / 1300);
          if (k === 1) { el.textContent = full; return; }
          el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString("en-US") + (/%$/.test(full) ? "%" : "");
          requestAnimationFrame(run);
        })(t0);
      });
    }, { threshold: 0.6 });
    all("[data-pjx-count]").forEach(function (el) { io.observe(el); });
  }
})();
