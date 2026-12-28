/* About page: team wall, office clocks, and scroll animations (GSAP + ScrollTrigger, self-hosted in
   assets/js/vendor). Without JS, or with "reduce motion" on, the page is complete and still. */
(function () {
  var team = document.querySelector(".abx-team");
  if (!team) return;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- team wall: one panel is open; hover, tap or focus opens another (wide screens) */
  var people = all("li", team), wide = matchMedia("(min-width: 900px)");
  function open(li) {
    people.forEach(function (p) {
      p.classList.toggle("is-open", p === li);
      p.querySelector(".abx-open").setAttribute("aria-expanded", String(p === li));
    });
  }
  function mode() { all(".abx-open", team).forEach(function (b) { b.hidden = !wide.matches; }); }
  team.classList.add("is-live");
  mode();
  if (wide.addEventListener) wide.addEventListener("change", mode);
  people.forEach(function (li) {
    li.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") open(li); });
    li.querySelector(".abx-open").addEventListener("click", function () { open(li); });
    li.querySelector(".abx-open").addEventListener("focus", function () { open(li); });
  });

  /* ---------- clocks */
  var clocks = all("[data-abx-clock]").map(function (el) {
    try { return { el: el, f: new Intl.DateTimeFormat("en-GB", { timeZone: el.getAttribute("data-abx-clock"), hour: "2-digit", minute: "2-digit", hourCycle: "h23" }) }; } catch (e) { return null; }
  }).filter(Boolean);
  function tick() {
    var now = new Date();
    clocks.forEach(function (c) { var s = c.f.format(now); if (c.el.textContent !== s) c.el.textContent = s; });
  }
  tick(); setInterval(tick, 5000);
  if (clocks.length) document.querySelector(".abx-buyers").hidden = false;

  if (still) return;

  /* ---------- scroll animations */
  var V = "/assets/js/vendor/", started = false;
  function load(src, next) {
    var s = document.createElement("script");
    s.src = src; s.onload = next;
    document.head.appendChild(s);
  }
  function start() {
    if (started) return;
    started = true;
    removeEventListener("scroll", start);
    load(V + "gsap-3.15.1.min.js", function () { load(V + "ScrollTrigger-3.15.1.min.js", init); });
  }
  addEventListener("scroll", start, { passive: true });
  if (document.readyState === "complete") setTimeout(start, 600);
  else addEventListener("load", function () { setTimeout(start, 600); });

  function init() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });

    // story: words light up as the reader reaches them (characters in Chinese)
    var say = document.querySelector("[data-abx-say]"), zh = /^zh/.test(document.documentElement.lang), text = say.textContent;
    say.textContent = "";
    var bits = (zh ? text.match(/[A-Za-z]+|[^A-Za-z][，。：、；]?/g) : text.match(/\S+\s*/g)).map(function (w) {
      var s = document.createElement("span"); s.textContent = w; say.appendChild(s); return s;
    });
    gsap.fromTo(bits, { opacity: 0.22 }, { opacity: 1, ease: "none", duration: 0.4, stagger: 0.12, scrollTrigger: { trigger: say, start: "top 78%", end: "bottom 48%", scrub: 0.4 } });

    // numbers count up once
    all("[data-abx-count]").forEach(function (el) {
      var full = el.textContent, n = parseInt(full, 10), o = { n: 0 };
      gsap.to(o, { n: n, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true },
        onUpdate: function () { el.textContent = Math.round(o.n) + full.replace(/^\d+/, ""); } });
    });

    // promises: each tick is drawn when its line arrives
    all(".abx-promise li").forEach(function (li) {
      var path = li.querySelector("path");
      path.setAttribute("stroke-dasharray", "1");
      gsap.fromTo(path, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.6, ease: "power2.inOut", scrollTrigger: { trigger: li, start: "top 78%", once: true } });
    });

    // work: the row travels sideways with the scroll on wide screens; phones swipe it
    var row = document.querySelector(".abx-row"), mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", function () {
      gsap.to(row, { scrollLeft: function () { return row.scrollWidth - row.clientWidth; }, ease: "none", scrollTrigger: { trigger: row, start: "top 75%", end: "bottom 10%", scrub: 0.6, invalidateOnRefresh: true } });
    });

    // lazy images and sections further up change the page height: measure again
    if ("ResizeObserver" in window) {
      var timer = 0, last = document.body.offsetHeight;
      new ResizeObserver(function () {
        var h = document.body.offsetHeight;
        if (h === last) return;
        last = h; clearTimeout(timer);
        timer = setTimeout(function () { ST.refresh(); }, 160);
      }).observe(document.body);
    }
  }
})();
