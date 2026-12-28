/* Services hub: project filter, current service in the side list, hover previews, and scroll animations
   (GSAP + ScrollTrigger, self-hosted in assets/js/vendor). Without JS, or with "reduce motion" on, the page is
   complete and still; the filter and the side list work either way. */
(function () {
  var root = document.querySelector(".svx-list");
  if (!root) return;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- side list: mark the service on screen */
  var links = all(".svx-rail a");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    all(".svx-ch").forEach(function (c) { io.observe(c); });
  }

  /* ---------- project filter: cards that stay glide to their new place */
  var bar = document.querySelector(".svx-filter"), cards = all(".svx-cards li"), buttons = all("button", bar);
  bar.hidden = false;
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var kind = b.getAttribute("data-filter"), before = cards.map(function (c) { return c.hidden ? null : c.getBoundingClientRect(); });
    buttons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    // phones: the filter row scrolls sideways, so bring the chosen button to the middle
    if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: b.offsetLeft - bar.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
    cards.forEach(function (c) { c.hidden = kind !== "all" && c.getAttribute("data-kind").split(" ").indexOf(kind) < 0; });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    if (still || !cards[0].animate) return;
    cards.forEach(function (c, i) {
      if (c.hidden) return;
      var now = c.getBoundingClientRect(), was = before[i];
      c.animate(was ? [{ transform: "translate(" + (was.left - now.left) + "px," + (was.top - now.top) + "px)" }, { transform: "none" }]
        : [{ opacity: 0, transform: "scale(0.92)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
    });
  });

  if (still) return;

  /* ---------- project cards: a short muted preview while the pointer is over the card */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    all("[data-svx-preview]").forEach(function (m) {
      var a = m.closest("a"), v = null;
      a.addEventListener("pointerenter", function () {
        if (!v) {
          var src = m.getAttribute("data-svx-preview");
          v = document.createElement("video");
          v.muted = v.loop = v.playsInline = true;
          v.setAttribute("aria-hidden", "true");
          v.innerHTML = '<source src="' + src + '.webm" type="video/webm"><source src="' + src + '.mp4" type="video/mp4">';
          v.addEventListener("playing", function () { m.classList.add("is-playing"); });
          m.appendChild(v);
        }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      });
      a.addEventListener("pointerleave", function () { if (v) { v.pause(); m.classList.remove("is-playing"); } });
    });
  }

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
    var stage = function (id) { return document.querySelector(".svx-ch--" + id + " .svx-stage"); };
    // moves with the scroll while the picture crosses the screen
    var scrub = function (el) { return { trigger: el, start: "top 80%", end: "bottom 15%", scrub: 0.5, invalidateOnRefresh: true }; };
    // plays once when the picture is well in view
    var once = function (el) { return { trigger: el, start: "top 68%", once: true }; };

    // website: the page scrolls inside its browser and phone
    var web = stage("website");
    all(".svx-scroll", web).forEach(function (img) {
      gsap.to(img, { ease: "none", scrollTrigger: scrub(web), y: function () {
        var view = img.closest(".svx-view, .svx-phone").clientHeight;
        return -Math.max(0, Math.min(img.offsetHeight - view, view * 1.7));
      } });
    });
    gsap.from(web.querySelector(".svx-phone"), { yPercent: 45, ease: "none", scrollTrigger: { trigger: web, start: "top 90%", end: "top 25%", scrub: 0.5 } });

    // seo: the chart draws itself, then the AI citations report arrives
    var seo = stage("seo");
    gsap.timeline({ scrollTrigger: once(seo) })
      .fromTo(seo.querySelector(".svx-wipe"), { scaleX: 1 }, { scaleX: 0, duration: 1.8, ease: "power1.inOut" })
      .from(seo.querySelector(".svx-report--side"), { y: 70, autoAlpha: 0, duration: 0.6, ease: "power3.out" }, "-=0.5");

    // marketing: the reports are dealt one after another
    var ads = stage("marketing");
    gsap.from(all(".svx-ad", ads), { y: 260, rotation: 7, autoAlpha: 0, duration: 0.75, stagger: 0.2, ease: "power3.out", scrollTrigger: once(ads) });

    // social: two rows of posts slide against each other
    var soc = stage("social"), rows = all(".svx-posts", soc);
    var over = function (row) { return Math.max(0, row.scrollWidth - soc.clientWidth + 48); };
    gsap.to(rows[0], { x: function () { return -over(rows[0]); }, ease: "none", scrollTrigger: scrub(soc) });
    gsap.fromTo(rows[1], { x: function () { return 100 - over(rows[1]); } }, { x: 150, ease: "none", scrollTrigger: scrub(soc) });

    // green: certificate and data come out of the page
    var green = stage("green");
    gsap.from(all(".svx-leaf--cert, .svx-leaf--data", green), { x: "-55%", scale: 0.8, autoAlpha: 0, duration: 0.8, stagger: 0.2, ease: "power3.out", scrollTrigger: once(green) });

    // process: the line reaches each step in turn (vertical on phones)
    var steps = document.querySelector(".svx-steps"), line = steps.querySelector(".svx-line b"), mm = gsap.matchMedia();
    var draw = function (axis) {
      var from = {}, to = { ease: "none" }; from[axis] = 0; to[axis] = 1;
      gsap.timeline({ scrollTrigger: { trigger: steps, start: "top 80%", end: axis === "scaleX" ? "top 30%" : "bottom 60%", scrub: 0.5 } })
        .fromTo(line, from, Object.assign(to, { duration: 4 }))
        .from(all("li > span", steps), { scale: 0.4, autoAlpha: 0, duration: 0.6, stagger: 1.1 }, 0);
    };
    mm.add("(min-width: 900px)", function () { draw("scaleX"); });
    mm.add("(max-width: 899.98px)", function () { draw("scaleY"); });

    // numbers count up once
    all("[data-svx-count]").forEach(function (el) {
      var full = el.textContent, n = parseInt(full, 10), o = { n: 0 };
      gsap.to(o, { n: n, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true },
        onUpdate: function () { el.textContent = Math.round(o.n) + full.replace(/^\d+/, ""); } });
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
