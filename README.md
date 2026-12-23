# balis199.github.io

Personal portfolio of Mark Schuddeboom, served by GitHub Pages at
<https://balis199.github.io>. Repo rules and conventions live in `AGENTS.md`;
`PLAN.md` tracks content and open items.

Vanilla HTML/CSS/JS, no build step. Dark theme by default with a light theme
toggle (persisted in localStorage). Fixed glassmorphism top navbar (brand left,
icon nav links right), sections and cards as semi-transparent horizontal bars
with backdrop blur so the animated background shows through.

## Structure

```
├── index.html            landing: hero (canvas backdrop + typing tagline), selected work, quick facts
├── projects.html         filterable grid of 7 curated projects, each card links to its detail page
├── project-*.html        one detail page per project (project-uav, -surf, -knltb, -bmx, -aml, -abm, -trax),
│                         paper-like write-ups (abstract, why/how/what, conclusions, links) with figures
├── about.html            bio, experience timeline, education, skills
├── hobbies.html          surfing/coaching + running, with photo slots (assets/img/hobby-*.jpg)
│                         that show a placeholder until real photos are dropped in
├── contact.html          email, GitHub, LinkedIn
├── sw.js                 service worker: network-first for same-origin GETs, so a push shows up
│                         on the next load instead of after the Pages cache (max-age=600) expires
├── scripts/strava_stats.py  pulls run stats from the Strava API, writes assets/data/strava.json
├── scripts/check_pages.py   asserts all *.html share navbar, footer and script order (run locally)
├── .github/workflows/strava-stats.yml  runs strava_stats.py weekly + on demand, commits the JSON
├── assets/data/strava.json  the stats file hobbies.html loads (created by the workflow)
├── feedback/             collected feedback (pending.json pushed by feedback mode, manual exports)
├── assets/
│   ├── css/style.css         design tokens (CSS custom properties) + all component styles
│   ├── js/feedback-config.js SINGLE on/off switch for the feedback system (enabled: true/false)
│   ├── js/feedback.js        feedback overlay (only runs when the config enables it)
│   ├── js/main.js            theme toggle, mobile nav, scroll reveals, project filter, hero canvas/typing, SW registration
│   ├── Mark-Schuddeboom-CV.pdf public CV linked from the landing page
│   └── img/                  favicon, per-project SVG thumbnails, og-image
├── PLAN.md               content plan and open items
└── README.md             this file
```

## Editing content

- Pages are plain HTML; the top navbar and footer markup are duplicated in each
  page, so keep them identical across all files. `python scripts/check_pages.py`
  verifies navbar, footer, script order and duplicate element ids across all
  pages; run it after editing any page.
- Projects live as `<article class="card project-card" data-categories="...">`
  in `projects.html`. Categories feed the filter buttons (`all`, `ml`,
  `sport`, `data`, `sim`). Each card links (whole card, via `.card-link`) to
  its detail page `project-<slug>.html`; add a new project by adding a card
  plus a detail page and linking them.
- Colors, spacing and type live as CSS custom properties at the top of
  `assets/css/style.css`; the light theme is the `[data-theme="light"]` block.
- New images go in `assets/img/`.

## Feedback mode (for iterating on the design)

The site has a built-in feedback overlay, controlled by one setting:
`window.FEEDBACK_CONFIG.enabled` in `assets/js/feedback-config.js`.
Set it to `false` to ship the site without any feedback UI.

When enabled, an `FB` button appears bottom-right on every page. Click it to
enter feedback mode (it stays on across pages via sessionStorage, Esc exits):

- click or right-click any element to attach a note to it,
- the element gets a numbered outline badge, hover shows a dashed outline,
- entries (page, CSS path, element snippet, coordinates, note, timestamp) are
  buffered in localStorage and listed in the panel.

Entries can then be pushed somewhere checkable, no copy/download needed:

- **Save to repo** commits all unsent entries into `feedback/pending.json` on
  `main` via the GitHub Contents API (each save triggers a Pages rebuild).
  It needs a token, entered once in the panel and stored only in that
  browser's localStorage, never in this repo. Use a fine-grained PAT with
  only "Contents: read and write" on `balis199/balis199.github.io`:
  GitHub -> Settings -> Developer settings -> Personal access tokens ->
  Fine-grained tokens. `Disconnect` removes it from the browser again.
- **Send as issue** (no token needed) opens a prefilled GitHub issue
  (label `feedback`) in a new tab; submit it there and it lands in the repo's
  issue list.
- `Copy JSON` / `Download` remain as a manual fallback; raw exports can be
  saved under `feedback/` (e.g. `feedback/portfolio-feedback-YYYY-MM-DD.json`).

Either way the collected feedback is then visible in this repo
(`feedback/pending.json`, saved exports, or issues labeled `feedback`) and
becomes the input for the next iteration.

## Strava stats on hobbies.html

The running stat slots are filled at page load from `assets/data/strava.json`.
That file is produced by the `Refresh Strava stats` workflow
(`.github/workflows/strava-stats.yml`, weekly + manual dispatch), which runs
`scripts/strava_stats.py`: it exchanges a refresh token for an access token,
pages through `/athlete/activities`, and approximates personal records over
standard race distances (marathon 42.195 km, half 21.0975 km, 10K 10 km): every
run whose GPS distance falls in a generous window around the official distance
is pace-projected onto the exact official distance (moving time * official /
measured), matching how Strava derives its own distance records, and the best
projection wins. The API has no personal-records endpoint, so these are
best-effort approximations from the logged activity history. If the file is
missing the slots show `n/a`.

One-time setup (never paste the secrets into chat or commit them):

1. Create an API app at <https://www.strava.com/settings/api>:
   Application Name e.g. "Portfolio stats", Website `https://balis199.github.io`,
   Authorization Callback Domain `localhost` (only used once, locally, to
   receive the authorization code; the refresh token then lives in repo
   secrets and all API calls happen server-side in Actions).
2. Authorize it once in a browser (the `activity:read_all` scope is required,
   otherwise `/athlete/activities` returns 401):
   `https://www.strava.com/oauth/authorize?client_id=<id>&response_type=code&redirect_uri=http://localhost&approval_prompt=force&scope=activity:read_all`
   After approving, the browser redirects to `http://localhost/?code=...` and
   the page itself shows a connection error because nothing listens on
   localhost. That is expected: just copy the `code` parameter from the
   address bar.
3. Exchange the code for tokens:
   `curl -X POST https://www.strava.com/oauth/token -d client_id=<id> -d client_secret=<secret> -d code=<code> -d grant_type=authorization_code`
4. Store the credentials as repo secrets (run these yourself):
   `gh secret set STRAVA_CLIENT_ID --repo balis199/balis199.github.io`,
   same for `STRAVA_CLIENT_SECRET` and `STRAVA_REFRESH_TOKEN`.
5. Run the workflow once from the Actions tab (or `gh workflow run strava-stats.yml`).

## Preview locally

```
python -m http.server 8000
```

then open <http://localhost:8000>.

## Deploy

GitHub Pages serves this repo automatically from `main` at the repo root, so
deploying is just:

```
git add -A && git commit -m "Update site" && git push
```

`sw.js` (registered in `main.js`) makes browsers revalidate same-origin
requests on every load, so the pushed version appears on the next page load
without a hard refresh. The worker script itself may take up to ~10 minutes
to update (Pages cache), after that all loads are network-first.

A custom domain later only needs a `CNAME` file at the repo root plus a DNS
record.
