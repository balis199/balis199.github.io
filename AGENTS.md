# AGENTS.md - personal portfolio (balis199.github.io)

Repo-specific instructions for building the personal portfolio site in this
folder. The global `~/.vibe/AGENTS.md` targets the UA-MM-fusion-UAV-detection
repo and does not apply here.

## Stack and structure

- Vanilla HTML/CSS/JS only. No build step, no frameworks, no npm.
- Multi-page site with a fixed glassmorphism top navbar: `index.html` (landing),
  `projects.html`, `about.html`, `hobbies.html`, `contact.html`, plus one
  detail page per project (`project-<slug>.html`, linked from the project
  cards). The navbar markup lives in the duplicated header of every page.
- Shared layout on every page: the `<header class="navbar">` and
  `<footer class="footer">` markup are duplicated in each HTML file, keep them
  identical (enforced by `scripts/check_pages.py`, run it after editing a
  page), and load the scripts at the end of `<body>` in this order:
  `assets/js/feedback-config.js`, `assets/js/feedback.js`, `assets/js/main.js`.
- All styling in `assets/css/style.css`; behavior split over
  `assets/js/main.js` (theme, nav, scroll reveals, project filter, hero
  canvas/typing, service worker registration) and `assets/js/feedback.js`
  (feedback overlay); images in `assets/img/`.
- `sw.js` in the repo root is the service worker (scope `/`): network-first
  for same-origin GETs, so pushed changes show up on the next load instead of
  after the Pages cache (max-age=600) expires. Keep it at the root and keep
  it network-first; bump the `CACHE` name in it when changing caching rules.
- `feedback/` holds collected feedback: `pending.json` (pushed by feedback
  mode) and manual exports (`portfolio-feedback-YYYY-MM-DD.json`).
- On mobile the top navbar keeps the brand and hamburger; nav links collapse
  into a dropdown panel, socials hide.
- Sections and cards use semi-transparent backgrounds with backdrop blur
  (glassmorphism horizontal bars), so the animated hero canvas shows through.
- Nav links and section titles use inline SVG icons (stroke-based, currentColor).
- SVG ids must be unique within a page: the inline card thumbnails each define a
  `<radialGradient>`, so give each a slug-based id (`g-uav`, `g-surf`, ...)
  instead of a shared `id="g"`.
- Design tokens (colors, spacing, type scale) as CSS custom properties at the
  top of `style.css`. Dark theme is the default; light theme via
  `data-theme="light"` on `<html>`, persisted in localStorage.
- Responsive by default (mobile-first); respect `prefers-reduced-motion`.
- No em dashes in user-facing text, comments, or docs; use colons, commas,
  or hyphens in structural roles only.

## Content

- Real content only, sourced from the CV and internship/thesis documents on
  the Desktop (`CV-Mark-Schuddeboom.pdf`, `Stagerapport KNLTB.pdf`,
  `Stagerapport USPC.pdf`, `Thesis 3d bewegingsanalyse bij surfen.docx`).
- Narrative angle: sport science + data science (surfing thesis, BMX and
  tennis internships, surf coach, AI/automation at FORWARD.one). Landing hero
  is a big typographic statement.
- Project cards: inline SVG thumbnail (the SVG lives in the card markup so CSS
  hover animations can reach its elements; the standalone file in
  `assets/img/` is kept for the detail-page background), title, one-paragraph
  description, tech tags, links (GitHub/demo/report). The whole card links to
  its `project-<slug>.html` detail page (stretched `.card-link`); the detail
  pages carry the full paper-like write-up (see PROJECT-PAGES-PLAN.md).
- Keep personal contact details (phone, address) off the site; email, GitHub,
  LinkedIn only (LinkedIn: `https://www.linkedin.com/in/mark-schuddeboom/`).

## Feedback system

- Single on/off switch: `enabled` in `assets/js/feedback-config.js`. When
  false, no feedback UI ships at all.
- In feedback mode the owner clicks or right-clicks elements to annotate
  them. Entries buffer in localStorage, then "Save to repo" commits them to
  `feedback/pending.json` on main via the GitHub Contents API, or "Send as
  issue" opens a prefilled issue with label `feedback`.
- Never commit tokens or secrets. The GitHub token lives only in the
  browser's localStorage (use a fine-grained PAT with Contents read+write on
  this repo only).
- `feedback/pending.json` and issues labeled `feedback` are the input for the
  next iteration: read them, implement the notes, commit. Close them with the
  `gh` CLI (e.g. `gh issue close 7 --repo balis199/balis199.github.io`), not the
  agent connector: `connector_github_app` is a read-only GitHub App token and
  gets 403 on issue/comment writes.

## Design decisions (learned the hard way)

- Sections are full-width horizontal bars alternating solid (`--bg-solid`) and
  fully transparent, so the animated canvas shows through the transparent
  ones. `about.html` uses `class="main flip"` to start with transparent.
- Project cards: the thumbnail SVG must stay see-through (its baked-in dark
  `rect[fill="#0b0b10"]` is recolored semi-transparent via CSS attribute
  selectors and the `url(#...)` gradient rects are hidden, in both themes),
  while `.card-body` (the text) is solid `--bg-solid`. Do not use
  `filter: invert()` on SVGs: it destroys the accent colors.
- Project detail pages: the project SVG is a full-page `position: fixed`
  background (`.project-bg`). SVG files have no intrinsic size, so use an
  `<img>` with `object-fit: cover` or set a matching `background-color`,
  otherwise wide screens show side bars where the SVG rect ends.
- Strava PRs must be pace-projected onto the exact official distances
  (42195 / 21097.5 / 10000 m), not the raw moving time of a run in a distance
  window, otherwise they disagree with Strava's own records.

## Workflow

- Preview locally with any static server (e.g. `python -m http.server`) before
  pushing; iterate visually with the browser.
- Deploy: push `main` to `origin` (`balis199/balis199.github.io`). Pages
  serves the repo root automatically and rebuilds on every push.
- Custom domain later: add a `CNAME` file at the root plus DNS records; no
  restructure needed.
- Update `README.md` when structure or commands change.
