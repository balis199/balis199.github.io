# Portfolio plan - personal github.io site

Goal: a personal portfolio on GitHub Pages that presents Mark Schuddeboom's
work and experience in an interactive, designer-grade way. Live at
`https://balis199.github.io` (repo `balis199/balis199.github.io`). Repo rules
and conventions live in `AGENTS.md`; this file tracks content and plan.

## Decisions (locked in)

- Stack: vanilla HTML/CSS/JS, no build step (full control for custom
  interactivity, zero friction on GitHub Pages)
- Content: curated 6 projects, each with a card on `projects.html` and its
  own detail page `project-<slug>.html`
- URL: `https://balis199.github.io`; repo structured so a custom domain later
  is just a `CNAME` file + DNS record
- Style: dark, between "designer" and "dev aesthetic" - strong typography,
  refined spacing, subtle motion

## Current structure

```
Portfolio/
├── index.html            landing: hero (canvas + typing tagline), selected work, quick facts
├── projects.html         filterable grid of 7 project cards, each links to its detail page
├── project-*.html        one detail page per project (uav, surf, knltb, bmx, aml, abm, trax),
│                         paper-like write-ups with figures (see PROJECT-PAGES-PLAN.md)
├── about.html            bio, experience timeline, education, skills
├── hobbies.html          surfing/coaching + running: photo slots (assets/img/hobby-*.jpg),
│                         Strava stat slots (values filled from Strava)
├── contact.html          email, GitHub, LinkedIn
├── sw.js                 service worker: network-first, deploys show on next load (no cache wait)
├── scripts/strava_stats.py + .github/workflows/strava-stats.yml
│                         weekly Actions job: Strava API -> assets/data/strava.json (race PR slots)
├── scripts/check_pages.py  asserts all pages share navbar, footer and script order
├── assets/data/strava.json   stats file loaded by hobbies.html at runtime
├── assets/
│   ├── css/style.css         design tokens (CSS custom properties), dark/light themes, responsive
│   ├── js/feedback-config.js single on/off switch for the feedback system
│   ├── js/feedback.js        feedback overlay (annotate elements, save to repo / send as issue)
│   ├── js/main.js            nav, theme toggle, scroll reveals, project filter, hero canvas/typing, SW registration
│   └── img/                  favicon, per-project SVG thumbnails, og-image
├── feedback/             collected feedback (pending.json pushed by feedback mode, manual exports)
├── PLAN.md               this file
└── README.md             how to update content and deploy
```

## Content (sourced from CV + local repos)

- Hero: name, tagline, short bio (MSc Data Science student, backgrounds in
  architecture and human movement science, AI/automation engineer at
  FORWARD.one, surf coach in Scheveningen, Zandvoort and the Rotterdam
  wavepool)
- Projects (7, each: description, tech tags, links, thumbnail, detail page):
  1. UA-MM-fusion UAV detection (MSc thesis) - uncertainty-aware multimodal
     fusion for UAV detection with RGB, radar, lidar and sound
  2. Bachelor thesis: 3D motion analysis of surfing - validating Xsens MVN IMU
     data against an OptiTrack marker system on land, then a proof of concept
     in a wavepool; one of the first fully 3D analyses of surfing
  3. KNLTB internship - `intensitydata` Python package turning raw Hawkeye
     JSON into workload/intensity metrics for a tennis dashboard (SQL)
  4. USPC internship - 3D motion tracking of elite BMX riders (IMU + high-speed
     video) with a dashboard comparing two runs
  5. Applied machine learning - group project, finetuned ResNet models
  6. Agent-based modeling - Schelling + Epstein & Axtell style football riot
     model with a logit decision game
  7. TRAX freelance project - scoring candidate cue times from surf-session data,
     with offline evaluation and a review workflow
- Experience timeline (ordered by end date, current roles on top):
  independent surf coach (ZZP), AI/automation engineer at FORWARD.one,
  Python developer internship at KNLTB, teaching assistant (THUAS, MATLAB to
  Python lab migration), 3D motion research internship at USPC, data entry
  NOC*NSF, surfschool manager
- Education: MSc Data Science (in progress), BSc Human Movement Science THUAS
  (the KNLTB and USPC internships were part of this study), BSc Architecture
  TU Delft, VWO
- Skills: Python, SQL, R, ML, data visualization, dashboard building
- Contact: open to full-time roles, especially companies combining sensors and
  AI or high-profile agentic AI companies (caveat: still finishing the MSc
  thesis); links: email, GitHub, LinkedIn

## Interactivity (implemented)

- Sticky left nav with active-page highlight and smooth scrolling; mobile top
  bar with hamburger toggle
- Scroll-reveal animations via IntersectionObserver (respects
  prefers-reduced-motion)
- Dark/light theme toggle persisted in localStorage
- Filterable project grid (filter by topic)
- Card hover effects; whole card links to the project detail page
- Hero signature element: animated canvas gradient as full-page background
  + typing tagline
- Per-card SVG hover animations (thumbnails are inline SVG so CSS can reach
  them): drone rotates, surfer rides down-left along the wave, ball spins,
  BMX bike flips 180deg at the top of the arc, ML neurons fire left to
  right, ABM agents all hop one cell per time step (two land in conflict)
- Feedback mode: single switch in `assets/js/feedback-config.js`; click or
  right-click elements to annotate; entries push to `feedback/pending.json`
  (Contents API, token stored in localStorage only) or a prefilled issue
  labeled `feedback`

## Build & deploy

1. Done: repo created, Pages serves main/root automatically at
   `https://balis199.github.io`
2. Iterate: preview with `python -m http.server`, then `git push origin main`
   (Pages rebuilds on every push; the service worker makes the new version
   show up on the next page load, no hard refresh needed)
3. Custom domain later: add `CNAME` + point DNS, no restructure needed

## Open items

- Hobbies page: surf photos in as one continuous frame, Strava profile linked
  (strava.com/athletes/113331667), stat slots auto-filled from the Strava API
  via the strava-stats workflow (secrets set, see README); still open:
  running photos (assets/img/hobby-run-1..2.jpg)
- Portrait photo for the hero (currently pure typography)
- Set `enabled: false` in `assets/js/feedback-config.js` before sharing the
  site broadly, so no feedback UI ships
