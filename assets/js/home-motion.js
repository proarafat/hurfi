/* Home page scroll animations (GSAP + ScrollTrigger, self-hosted in assets/js/vendor; free for commercial sites).
   Loaded after the first paint. Without it, or with "reduce motion" on, every block stays readable and still. */
(function () {
  if (!document.querySelector(".hm-work") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
    say(gsap);
    phones(gsap);
    var mm = gsap.matchMedia();
    // a short window cannot show a whole project, so it keeps the swipe version
    mm.add("(min-width: 1000px) and (min-height: 600px)", function () { return workPinned(gsap); });
    mm.add("(max-width: 999.98px), (max-height: 599.98px)", function () { workSwipe(gsap); });
    mm.add("(min-width: 1000px)", function () { return stage(gsap, true); });
    mm.add("(max-width: 999.98px)", function () { stage(gsap, false); });
    // sections further up get their real height only when first shown (content-visibility): measure again then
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

  function say(gsap) {
    var p = document.querySelector("[data-hm-say]");
    if (!p) return;
    var zh = /^zh/.test(document.documentElement.lang), text = p.textContent;
    // Chinese has no spaces: split by character, but keep numbers and closing punctuation attached
    var parts = zh ? text.match(/[\dA-Za-z+]+|.[，。、；：！？]*/g) : text.split(/(\s+)/);
    p.textContent = "";
    var words = [];
    parts.forEach(function (w) {
      if (!w.trim()) { p.appendChild(document.createTextNode(w)); return; }
      var s = document.createElement("span");
      s.textContent = w; p.appendChild(s); words.push(s);
    });
    gsap.fromTo(words, { opacity: 0.18 }, { opacity: 1, ease: "none", stagger: 0.12,
      scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 48%", scrub: 0.4 } });
  }

  // how far a screenshot can move inside its frame (long pages are capped so they never race past)
  function travel(img, cap) {
    var view = img.closest(".hm-browser-view, .hm-phone");
    return -Math.max(0, Math.min(img.offsetHeight - view.clientHeight, view.clientHeight * cap));
  }

  function workPinned(gsap) {
    var root = document.querySelector(".hm-work"), track = root.querySelector(".hm-work-track");
    root.classList.add("is-pinned");
    var dist = function () { return Math.max(0, track.scrollWidth - document.documentElement.clientWidth); };
    var PACE = 0.72; // page scroll per pixel of sideways movement: 8 projects without an endless scroll
    var size = function () { root.style.height = Math.round(dist() * PACE) + window.innerHeight + "px"; };
    size();
    window.ScrollTrigger.addEventListener("refreshInit", size);
    var move = gsap.to(track, { x: function () { return -dist(); }, ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true } });
    gsap.to(root.querySelector(".hm-work-progress span"), { scaleX: 1, ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.5 } });
    gsap.utils.toArray(".hm-work-item", root).forEach(function (item) {
      var trig = function (start, end) { return { trigger: item, containerAnimation: move, start: start, end: end, scrub: true, invalidateOnRefresh: true }; };
      gsap.to(item.querySelector(".hm-browser-view img"), { y: function (i, el) { return travel(el, 1.7); }, ease: "none", scrollTrigger: trig("left 48%", "right 35%") });
      var phone = item.querySelector(".hm-phone");
      if (phone) {
        gsap.fromTo(phone, { x: 90, rotation: 5 }, { x: -30, rotation: -2, ease: "none", scrollTrigger: trig("left right", "right left") });
        gsap.to(phone.querySelector("img"), { y: function (i, el) { return travel(el, 1.2); }, ease: "none", scrollTrigger: trig("left 48%", "right 35%") });
      }
    });
    // keyboard: bring the focused project into view by scrolling the page to it
    var focus = function (e) {
      var el = e.target.closest(".hm-work-item, .hm-work-intro, .hm-work-end");
      if (!el || !e.target.matches(":focus-visible")) return;
      var x = el.getBoundingClientRect().left - track.getBoundingClientRect().left - (window.innerWidth - el.offsetWidth) / 2;
      window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY + Math.min(dist(), Math.max(0, x)) * PACE, behavior: "auto" });
    };
    root.addEventListener("focusin", focus);
    return function () {
      root.classList.remove("is-pinned"); root.style.height = "";
      root.removeEventListener("focusin", focus);
      window.ScrollTrigger.removeEventListener("refreshInit", size);
    };
  }

  function workSwipe(gsap) {
    var list = document.querySelector(".hm-work-list");
    gsap.utils.toArray(".hm-shot", list).forEach(function (img) {
      gsap.to(img, { y: function (i, el) { return travel(el, 1.4); }, ease: "none",
        scrollTrigger: { trigger: list, start: "top 75%", end: "bottom 15%", scrub: 0.4, invalidateOnRefresh: true } });
    });
  }

  // factory page builds itself -> search result climbs to the top -> an inquiry arrives
  // wide screens: the picture follows the active step of the timeline beside it; phones: it plays once when seen
  function stage(gsap, follow) {
    var el = document.querySelector(".hm-stage");
    if (!el) return;
    var q = gsap.utils.selector(el), bar = q(".hm-stage-bar b"), us = q(".hm-res--us"), ghosts = q(".hm-res--ghost");
    var text = q(".hm-query-text")[0], full = text.textContent, typed = { n: 0 };
    var tl = gsap.timeline({ defaults: { ease: "power2.out", duration: 0.5 }, paused: follow, scrollTrigger: follow ? null
      : { trigger: el, start: "top 65%", toggleActions: "play none none none" } });
    function swap(from, to, i) {
      tl.addLabel("step" + i).to(from, { autoAlpha: 0, y: -26, duration: 0.35, ease: "power1.in" }, follow ? ">" : "+=1.4")
        .to(bar[i - 1], { opacity: 0, duration: 0.2 }, "<").to(bar[i], { opacity: 1, duration: 0.2 }, ">")
        .fromTo(to, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.35 }, "<");
    }
    tl.from(q(".hm-site-hero"), { scaleY: 0.2, opacity: 0, transformOrigin: "50% 0" })
      .from(q(".hm-site-hero svg"), { rotation: -120, duration: 1.4, transformOrigin: "50% 50%" }, "<")
      .from(q(".hm-site-hero strong"), { y: 20, opacity: 0 }, "<0.25")
      .from(q(".hm-scene dl div"), { y: 24, opacity: 0, stagger: 0.12 }, "<0.2")
      .from(q(".hm-scene--site .hm-stage-btn"), { scale: 0.6, opacity: 0, ease: "back.out(2)" }, ">-0.1");
    swap(q(".hm-scene--site"), q(".hm-scene--search"), 1);
    tl.fromTo(typed, { n: 0 }, { n: full.length, duration: 0.9, ease: "none", onUpdate: function () { text.textContent = full.slice(0, Math.round(typed.n)); } })
      .from(ghosts, { opacity: 0, stagger: 0.06, duration: 0.25 })
      .fromTo(us, { y: 216, opacity: 0 }, { opacity: 1, duration: 0.25 }, "<")
      .fromTo(ghosts, { y: -100 }, { y: 0, stagger: { each: 0.14, from: "end" }, duration: 0.45, ease: "power2.inOut", immediateRender: false }, ">0.15")
      .to(us, { y: 0, duration: 0.75, ease: "power2.inOut" }, "<");
    swap(q(".hm-scene--search"), q(".hm-scene--mail"), 2);
    tl.from(q(".hm-mail"), { y: 60, scale: 0.92, opacity: 0, ease: "back.out(1.5)", duration: 0.6 }, "<0.1")
      .from(q(".hm-file"), { x: -20, opacity: 0, duration: 0.3 })
      .from(q(".hm-scene--mail .hm-stage-btn"), { scale: 0.6, opacity: 0, ease: "back.out(2)" }, "<0.1")
      .addLabel("step3");
    if (!follow) return;
    // site.js marks reached steps with .is-on; play forwards or backwards to the matching scene
    var items = gsap.utils.toArray(".rk-timeline-item"), at = 0;
    function sync() {
      var n = items.filter(function (i) { return i.classList.contains("is-on"); }).length;
      if (n === at) return;
      at = n;
      if (n) tl.tweenTo("step" + n, { overwrite: true }); else tl.tweenTo(0, { overwrite: true });
    }
    var mo = new MutationObserver(sync);
    items.forEach(function (i) { mo.observe(i, { attributes: true, attributeFilter: ["class"] }); });
    sync();
    return function () { mo.disconnect(); };
  }

  function phones(gsap) {
    var row = document.querySelector(".hm-phones-row");
    if (!row) return;
    gsap.to(row, { x: function () { return -Math.max(0, row.scrollWidth - row.parentNode.clientWidth); }, ease: "none",
      scrollTrigger: { trigger: row.parentNode, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true } });
  }
})();
