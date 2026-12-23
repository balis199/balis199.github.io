# Project detail pages: content plan of approach

Goal: fill the seven `project-<slug>.html` pages with real, paper-like write-ups.
This file is the plan of approach per project: where the facts come from, what
goes in each section, and which figures to use at each step. Repo rules live in
`AGENTS.md`; the site plan lives in `PLAN.md`.

## Structure per project page (paper-like)

Every project page follows the same skeleton:

1. **Abstract** (max 5 sentences) + one main eye-catcher image/figure directly
   under it. The eye-catcher is the single most telling visual of the project
   (setup photo, key result, or hero graph).
2. **Why** - the problem, motivation, and research question / business goal.
3. **How** - the approach: data, methods, tools, study design, pipeline.
4. **What** - the results: figures, graphs, metrics, deliverables. Graphs are
   essential here, not decoration.
5. **Conclusions** - what the results mean, answered question, limitations.
6. **What did I learn** - personal takeaways: technical skills, process
   lessons, domain insights.
7. **Links** (bottom of the page) - posters, presentations, reports,
   code repos, demos. Optional, only what exists.

Conciseness is a hard requirement: every section is short paragraphs, no
walls of text. The abstract caps at 5 sentences; Why/How/What/Conclusions/
Learnings each stay under ~120 words. Cut anything that does not carry the
story.

Source priority (per project):

1. The project's own code first, it is the most extensive source (scripts,
   notebooks, figures, data, notes). Only the UAV thesis is an actual git
   repo: `github.com/balis199/UA-MM-fusion-UAV-detection` (local clone at
   `~/Desktop/Data_Science_Master/Thesis/UAV`). The earlier projects (surf,
   KNLTB, USPC) predate regular git use, Python was just a data-processing
   tool there, so their "repo" is a local analysis folder of scripts and
   exported figures; use that folder where it exists.
2. The documents in `~/Desktop/Prive/Inschrijvingen Master/` (thesis docx,
   internship PDFs) and the CV are the fallback for narrative text and the
   formal write-up, not the primary source.

Rules for details and media:

- All facts are gathered from the sources listed per project below. No
  invented numbers.
- Pictures are added only when they carry the story of a section (setup,
  data sample, result). One eye-catcher per abstract, nothing more forced.
- Graphs: for the first pass, reuse the figures that already exist in the
  source material. In a second pass, regenerate the key graphs in-theme from
  the actual data (see visual rules below) and swap them in.
- Section styling reuses the existing `.section` bars on the detail pages;
  no new layout machinery. Figures sit inside the normal content column.

## Visual rules for figures (in-theme, later pass)

Design tokens from `assets/css/style.css`:

| Token | Dark theme | Light theme |
|---|---|---|
| `--bg` | `#0b0b10` | `#f6f6f4` |
| `--bg-solid` | `#15151d` | `#ffffff` |
| `--text` | `#f2f2f5` | `#141419` |
| `--muted` | `#9a9aad` | `#5c5c6b` |
| `--accent` | `#ccff00` | `#5a7a00` |
| `--font-sans` | Inter, system-ui | same |
| `--font-mono` | JetBrains Mono, Consolas | same |

- Graphs use `--bg-solid` as canvas, `--text` for titles/axes, `--muted`
  for secondary labels, `--accent` for the primary series. Secondary series
  can reuse the thumbnail palette (`#00d2be`, `#ff8a00`, `#8b5cf6`, `#ff5c5c`).
- Export as SVG when possible so text stays crisp and CSS-themeable; PNG only
  for photos. Store under `assets/img/` named `project-<slug>-fig<N>.<ext>`.
- Eye-catchers can be photos (wavepool, BMX, tennis court) or a hero figure;
  they must read well at full content width.

## Per-project plan

### 01 - `project-uav.html` - UA-MM-fusion UAV detection (MSc thesis) - WIP

Status: work in progress. The page ships with the existing `.wip` badge
(next to the title, as on the landing hero) and a short stub: 2-sentence
abstract, one Why/How paragraph each, and the Links section. No figures yet;
fill in the full paper-like structure when the thesis is finished.

- Sources: repo `github.com/balis199/UA-MM-fusion-UAV-detection` (local clone
  `~/Desktop/Data_Science_Master/Thesis/UAV`: data, notebooks, figures, README),
  plus `Thesis/Prep docs` and CV.
- Abstract: uncertainty-aware multimodal (RGB + radar + lidar + sound)
  fusion for UAV detection; why fusion, why uncertainty; key result.
- Eye-catcher: sensor-fusion schematic or the strongest detection result figure
  already in the thesis repo.
- Why: single-modality detection failure modes; need for uncertainty-aware
  fusion.
- How: modalities and preprocessing, fusion architecture, uncertainty
  estimation, evaluation protocol.
- What: existing figures from the thesis repo (detection performance, fusion
  gains, uncertainty calibration); later regenerate in-theme from the data.
- Conclusions + learnings: what fusion bought, what uncertainty added, thesis
  process lessons.

### 02 - `project-surf.html` - 3D motion analysis of surfing (BSc thesis)

- Sources: the surf-thesis local analysis folder first (scripts, notebooks,
  exported figures, raw motion data); fallback narrative:
  `~/Desktop/Prive/Inschrijvingen Master/Thesis 3d bewegingsanalyse bij
  surfen.docx`. Surf coaching photos in `assets/img/hobby-surf-*.jpg`.
- Abstract: one of the first fully 3D analyses of surfing; Xsens MVN IMU
  validated on land against OptiTrack; proof of concept in a wavepool.
- Eye-catcher: wavepool setup photo or the land-validation scatter/figure from
  the thesis.
- Why: 2D video analysis limits; 3D dynamics of surfing unquantified.
- How: IMU vs OptiTrack validation on land, then wavepool proof of concept.
- What: validation plots and wavepool results from the thesis docx; later
  regenerate in-theme from the raw motion data.
- Conclusions + learnings: what 3D adds for coaches/scientists; sensor
  validation lessons.
- Links: thesis PDF/docx if shareable.

### 03 - `project-knltb.html` - intensitydata (KNLTB internship)

- Sources: the local `intensitydata` analysis folder first (package code,
  scripts, example outputs); fallback narrative: `~/Desktop/Prive/Inschrijvingen
  Master/Stagerapport KNLTB.pdf` (sprints, requirements, design) and the CV
  internship entry.
- Abstract: Python package turning raw Hawkeye JSON into workload/intensity
  metrics feeding a SQL dashboard for tennis.
- Eye-catcher: data pipeline diagram (Hawkeye JSON -> intensitydata -> SQL ->
  dashboard) or a sample intensity graph from the report.
- Why: coaches need workload/intensity feedback, raw Hawkeye JSON is
  unusable directly.
- How: two sprints (raw data parsing, complex parameters), package design,
  SQL metric layer.
- What: example metrics/figures from the report; later regenerate an
  in-theme intensity graph from real match data.
- Conclusions + learnings: working with real sports data, package design,
  stakeholder feedback.
- Links: internship report PDF, package repo if public.

### 04 - `project-bmx.html` - BMX frontflip analysis (USPC internship)

- Sources: the local USPC analysis folder first (dashboard code, motion-data
  processing scripts, figures); fallback narrative:
  `~/Desktop/Prive/Inschrijvingen Master/Stagerapport_USPC.pdf` (written as a
  paper: intro, method, results) and the CV internship entry.
- Abstract: which Movella DOT (IMU) variables influence jump height during a
  BMX frontflip; dashboard comparing two runs of video + motion data.
- Eye-catcher: BMX frontflip photo/frame or the key variable-vs-jump-height
  figure from the report.
- Why: USPC wants technology to improve urban athletes; jump height is the
  measurable performance proxy.
- How: Movella DOTs + high-speed video, 10-week scope narrowed to frontflip
  jump height, analysis tool + advice report.
- What: results figures from the report (variable correlations); later
  regenerate in-theme from the motion data.
- Conclusions + learnings: scoping a research internship, IMU in action
  sports, building the comparison dashboard.
- Links: internship report PDF (written as a paper), dashboard demo if any.

### 05 - `project-aml.html` - Feathers in Focus (Applied ML group project)

- Sources: the group project repo `~/Desktop/Data_Science_Master/Applied
  machine learning` (notebooks, report, figures, training logs), CV.
- Abstract: finetuned ResNet models for bird species classification ("Feathers
  in Focus").
- Eye-catcher: strongest result figure from the project (confusion matrix or
  accuracy curves) or a sample classification.
- Why: fine-tuning pretrained CNNs vs training from scratch for a fine-grained
  vision task.
- How: dataset, augmentation, ResNet finetuning strategy, evaluation.
- What: existing result figures; later regenerate in-theme from the training
  logs.
- Conclusions + learnings: transfer learning, group project workflow.
- Links: project report, group repo.

### 06 - `project-abm.html` - Football riots: agent-based modeling

- Sources: the ABM project repo `~/Desktop/Data_Science_Master/ABM/Project`
  (notebooks, report, simulation outputs), CV.
- Abstract: Schelling segregation + Epstein & Axtell style riot model with a
  logit decision game for agent behavior.
- Eye-catcher: grid snapshot of the simulation or the key outcome plot from
  the project.
- Why: understand emergent crowd dynamics from simple agent rules.
- How: model setup, agent rules, logit choice, experiments.
- What: existing simulation output figures; later re-run and regenerate
  in-theme.
- Conclusions + learnings: emergence, ABM validation limits, agent-rule
  modeling lessons.
- Links: project report, notebooks/repo.

## Workflow per project

1. Extract facts and figures from the listed source files into a working note.
2. Draft the sections in the `project-<slug>.html` page (abstract first,
   5 sentences max, eye-catcher right under it) and close with the Links
   block. UAV stays a WIP stub with the badge until the thesis is done.
3. Insert existing figures/graphs where they belong (What section primarily).
4. Preview locally (`python -m http.server`), check both themes and mobile.
5. Second pass per project: regenerate key graphs in-theme from actual data
   using the token table above, swap in, re-preview.
6. Push `main`; Pages rebuilds automatically.
