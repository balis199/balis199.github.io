// Shared behavior for all pages: theme, nav, reveals, and page-specific widgets.
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Theme toggle, persisted in localStorage
const themeToggle = document.getElementById("theme-toggle");
const root = document.documentElement;

const savedTheme = localStorage.getItem("theme");
if (savedTheme) root.dataset.theme = savedTheme;

themeToggle.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
});

// Mobile nav toggle
const navToggle = document.getElementById("nav-toggle");
const nav = document.getElementById("nav");

navToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

// Close the mobile nav after picking a page
nav.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

// Navbar: solidify on scroll
const navbar = document.getElementById("navbar");
const onScroll = () => {
  if (window.scrollY > 40) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Highlight the current page in the nav
const current = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav-link").forEach((link) => {
  if (link.getAttribute("href") === current) link.classList.add("active");
});

// Scroll reveal via IntersectionObserver
const revealEls = document.querySelectorAll(".reveal");
if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("visible"));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));
}

// Typing tagline in the hero (static first phrase when motion is reduced)
const taglineEl = document.getElementById("tagline");
if (taglineEl) {
  const phrases = [
    "MSc Data Science student.",
    "AI/automation engineer.",
    "sport scientist and enthusiast.",
    "3D motion analyst.",
    "surf coach.",
  ];
  if (prefersReducedMotion) {
    taglineEl.textContent = phrases[0];
  } else {
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;
    const type = () => {
      const phrase = phrases[phraseIndex];
      taglineEl.textContent = phrase.slice(0, charIndex);
      let delay = deleting ? 35 : 70;
      if (!deleting && charIndex === phrase.length) {
        delay = 1600;
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 250;
      }
      charIndex += deleting ? -1 : 1;
      setTimeout(type, delay);
    };
    type();
  }
}

// Animated gradient backdrop in the hero
const heroCanvas = document.getElementById("hero-canvas");
if (heroCanvas && !prefersReducedMotion) {
  const ctx = heroCanvas.getContext("2d");
  if (ctx) {
  const blobs = [
    { x: 0.22, y: 0.28, r: 0.5, c: "204,255,0", speed: 0.00045 },
    { x: 0.82, y: 0.72, r: 0.55, c: "96,120,255", speed: 0.00032 },
    { x: 0.62, y: 0.18, r: 0.4, c: "0,210,190", speed: 0.00038 },
  ];
  let w = 0;
  let h = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = heroCanvas.clientWidth;
    h = heroCanvas.clientHeight;
    heroCanvas.width = w * dpr;
    heroCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);
  let t = 0;
  const frame = () => {
    t += 1;
    ctx.clearRect(0, 0, w, h);
    for (const b of blobs) {
      const x = (b.x + Math.sin(t * b.speed + b.y * 9) * 0.14) * w;
      const y = (b.y + Math.cos(t * b.speed * 0.8 + b.x * 9) * 0.14) * h;
      const radius = b.r * Math.max(w, h);
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, `rgba(${b.c}, 0.16)`);
      g.addColorStop(1, `rgba(${b.c}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  }
}

// Project filter on projects.html
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");
if (filterButtons.length > 0) {
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      projectCards.forEach((card) => {
        const categories = (card.dataset.categories || "").split(" ");
        const show = filter === "all" || categories.includes(filter);
        card.classList.toggle("hidden", !show);
      });
    });
  });
}

// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Strava stats on hobbies.html: assets/data/strava.json is refreshed by the
// strava-stats workflow from the Strava API. Slots keep their "..."
// placeholder if the file is missing or the fetch fails.
const slotEls = document.querySelectorAll("[data-slot]");
if (slotEls.length > 0) {
  fetch("assets/data/strava.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data) return;
      const map = {
        "marathon-pr": data.marathon_pr,
        "half-pr": data.half_pr,
        "10k-pr": data["10k_pr"],
        "marathons": data.marathons,
        "half-marathons": data.half_marathons,
      };
      slotEls.forEach((el) => {
        const v = map[el.dataset.slot];
        if (v !== undefined && v !== null) {
          el.textContent = String(v);
          el.removeAttribute("data-slot");
        }
      });
      const updated = document.getElementById("strava-updated");
      if (updated && data.updated) updated.textContent = data.updated;
    })
    .catch(() => {});
}

// Race pace charts on hobbies.html: assets/data/race-splits.json holds the
// official chip-timed splits of the goal races. Each [data-race] figure gets
// an inline SVG of pace per split segment (min/km); the y-axis is zoomed to
// the observed pace range so small differences stay visible.
function parseTime(t) {
  const parts = t.split(":").map(Number);
  return parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 60 + parts[1];
}

function fmtPace(secPerKm) {
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function renderPaceChart(el, race) {
  const W = 320, H = 200, P = { l: 44, r: 10, t: 20, b: 22 };
  const pts = [{ km: 0, s: 0 }].concat(race.splits.map(([km, t]) => ({ km, s: parseTime(t) })));
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    segs.push({
      mid: (pts[i].km + pts[i - 1].km) / 2,
      pace: (pts[i].s - pts[i - 1].s) / (pts[i].km - pts[i - 1].km),
    });
  }
  const maxKm = pts[pts.length - 1].km;
  const paces = segs.map((s) => s.pace);
  let lo = Math.min(...paces);
  let hi = Math.max(...paces);
  const pad = Math.max((hi - lo) * 0.25, 5);
  lo -= pad;
  hi += pad;
  const avg = pts[pts.length - 1].s / maxKm;
  const x = (km) => P.l + ((W - P.l - P.r) * km) / maxKm;
  const y = (p) => H - P.b - ((H - P.t - P.b) * (p - lo)) / (hi - lo);
  const line = segs.map((s, i) => `${i ? "L" : "M"}${x(s.mid).toFixed(1)},${y(s.pace).toFixed(1)}`).join(" ");
  const dots = segs
    .map((s) => `<circle class="dot" cx="${x(s.mid).toFixed(1)}" cy="${y(s.pace).toFixed(1)}" r="3"/>`)
    .join("");
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <text x="${W - P.r}" y="${P.t - 8}" text-anchor="end">${race.name} (chip ${race.chip})</text>
    <line class="axis" x1="${P.l}" y1="${H - P.b}" x2="${W - P.r}" y2="${H - P.b}"/>
    <line class="axis" x1="${P.l}" y1="${P.t}" x2="${P.l}" y2="${H - P.b}"/>
    <line class="avg" x1="${P.l}" y1="${y(avg).toFixed(1)}" x2="${W - P.r}" y2="${y(avg).toFixed(1)}"/>
    <text x="${W - P.r - 3}" y="${(y(avg) - 3).toFixed(1)}" text-anchor="end">avg ${fmtPace(avg)}/km</text>
    <path class="line" d="${line}"/>
    ${dots}
    <text x="${P.l}" y="${H - 6}">0</text>
    <text x="${W - P.r}" y="${H - 6}" text-anchor="end">${maxKm} km</text>
    <text x="${P.l - 4}" y="${y(hi) + 3}" text-anchor="end">${fmtPace(hi)}/km</text>
    <text x="${P.l - 4}" y="${y(lo) + 3}" text-anchor="end">${fmtPace(lo)}/km</text>
  </svg>`;
}

const chartEls = document.querySelectorAll("[data-race]");
if (chartEls.length > 0) {
  fetch("assets/data/race-splits.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data) return;
      chartEls.forEach((el) => {
        const race = (data.races || []).find((x) => x.id === el.dataset.race);
        if (race) renderPaceChart(el, race);
      });
    })
    .catch(() => {});
}

// Service worker: network-first so deploys show up immediately instead of
// waiting out the Pages cache (max-age=600). Registered from main.js; the
// worker itself lives at sw.js in the repo root for full scope.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
