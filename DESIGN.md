# DefenseFlywheel project page — Design

Status: implementation spec. Content source of truth: the latest manuscript (`ICLR_manuscript/main.tex` + `\input` files), digested by the content pipeline into `content/paper.md` and `content/data/*.json`. **The site never hard-codes numbers**: every value comes from the JSON (only prose sentences quoting the paper repeat numbers, and they must match the JSON).

## 1. Thesis and design stance

The paper's idea is a *loop*: an attacker finds failures in the current harness, a defender patches the harness, and the loop runs again with the model frozen. Most pages in this area are static Nerfies-style templates (ASB, PAIR, AutoDAN-Turbo) or leaderboards with no story (AgentDojo); see `research/design_survey.md`. Our page should let readers **run the loop themselves**: step through rounds and watch attacks show up and patches answer them, with every chart tied to the same state.

What makes this page better than the domain norm (and not a copy of Anthropic/OpenAI/Distill):

1. **The flywheel is the navigation.** One SVG ring motif (attack arc in crimson, defense arc in teal) appears as the logo, in the hero, in the method explainer and as the stepper in the co-evolution viewer, so the mental model carries through the whole page.
2. **Each round links three things.** Choosing a round (A_t/D_t) moves the trajectory cursor, shows the attack excerpt with its highlighted manipulation spans, and shows the defense patch as a code diff. You see *which* patch answered *which* attack and how much ASR changed.
3. **Utility always appears next to security.** Every security chart has a utility partner (BUR/AUR), because the paper's argument is that low ASR alone isn't enough (MELON/Task Shield).
4. **Exact numbers are one click away.** Every chart has a "View exact numbers" drawer containing the verbatim table, for reviewers and fact-checkers.
5. **The ethics framing is in the UX.** Attack excerpts are the paper's schematic, mechanism-level excerpts (`<malicious goal>` placeholders) and are labelled as such. We never show raw payloads.

## 2. Visual language — “Editorial security lab”

- **Type:** Source Serif 4 (display/headings), Inter (body/UI, 17px/1.65, 68ch measure), JetBrains Mono (code, traces, eyebrows, tabular numbers). Self-hosted via @fontsource (no third-party requests).
- **Semantic color, the same in every chart:** attack/ASR = crimson `--atk`; defense/DefenseFlywheel = teal `--def`; utility (BUR/AUR) = cobalt `--util`; baselines = slate `--base`; Pareto frontier = amber `--gold`. Stage I/II shading = faint cobalt / amber. Color is never the only cue: ASR solid, AUR dashed, BUR dotted; DefenseFlywheel is a star marker.
- **Grounds:** warm alabaster light (#faf9f6) and obsidian dark (#0f1115). Theme follows `prefers-color-scheme`; the header toggle overrides it and the choice persists. All chart colors are CSS variables, so switching theme never needs a redraw.
- **Grid:** body 68ch, figures `--col-page` 1080px, wide viewers `--col-wide` 1240px; works down to 360px.
- **Motion:** short (≤900ms) eased transitions and count-ups; everything respects `prefers-reduced-motion`.

## 3. Information architecture

| # | Anchor | Section | Owner | Content source |
|---|---|---|---|---|
| — | `#top` | Hero: title, authors/affiliations/footnotes, link buttons (Paper/arXiv **TODO**, Code = URL in paper, BibTeX), sandbox disclaimer, animated flywheel mark, 4 KPI cards, TL;DR, collapsible verbatim abstract | architect | paper.md, table01, table02 |
| 01 | `#method` | Method: sticky scrollytelling flywheel (threat model → attack phase: strategy loop, payload loop, prism → defense phase: principle loop, pattern loop, patch/DefDAG, replay & augmentation → recurse), objectives (Eq. 1–2), metric definitions, setup facts | architect | §3, §4.1 |
| 02 | `#coevolution` | Co-evolution viewer (Fig. 3): stepper over 11 steps (A0,D0)…(A5,D5) with play/pause and arrow keys; trajectory chart with stage shading; round card with attack excerpt and defense patch; seed toggle (main run + Runs 1–3, Fig. 8); attack-mechanism correspondences (Table 11) | architect | fig03_*, fig08, table11 |
| 03 | `#results` | Main comparison (Table 1 / Fig. 1): Pareto explorer (ASR vs BUR or AUR; model selector: Overall + 5 LLMs; hover for exact values + Δ vs DefenseFlywheel; family legend toggles) linked to a heat-table (rows = defenses, cols = models × metrics; hovering a row highlights its point) | architect | table01 |
| 04 | `#generalization` | Transfer: tabs **Unseen attacks** (Table 2, dumbbell No Defense→defense per attack, baseline selector, AGENTVIGIL separate), **Unseen suites** (Tables 3/12, suite selector + ASR–BUR scatter with frontier), **Unseen models** (Table 4 + Fig. 9 7×7 heatmap, metric toggle, hover row/col), **Unseen benchmark** (Table 13 Gray Swan) | charts helper | table02, table03, table04, table13 |
| 05 | `#ablations` | Five small multiples (Fig. 4 I–V), each with a one-line takeaway; hover cursors; fig04d shows the plotted values and notes the prose “13%” | charts helper | fig04a–e |
| 06 | `#case-studies` | OpenClaw/DTap: per-domain dumbbell H0→H* with metric toggle (Direct ASR / Indirect ASR / BUR / AUR), Workflow marked as source domain, Average row verbatim; DTap co-evolution steps (Table 8); payment audit (Table 9). WASP: ASR–AUR scatter (intermediate / end-to-end toggle) (Table 10, Fig. 5/7) | charts helper | table05, table08, table09, table10 |
| 07 | `#cost` | Evolution-time cost: per-round stacked bars (Fig. 6a) + component table (Table 6); deployment overhead D0→D5: token-composition stacked bars + system-prompt line (Table 7/Fig. 6b) | charts helper | table06, table07 |
| 08 | `#related` | Positioning map built from §2 text: rows = optimization surface (model weights / prompts / executable harness), columns = static defenses / unilateral self-improvement / attack–defense co-evolution; click a cell for the paper's one-line characterization + cited works | architect | 5.RelatedWork.tex |
| 09 | `#responsible` | Limitations (verbatim), ethics statement (verbatim, condensed accordion), release scope | architect | main.tex |
| — | `#cite` | BibTeX with copy button; venue shown as “ICLR 2027 manuscript” (acceptance not confirmed, per content flag #1) | architect | paper.md |

Sticky top bar: flywheel logo, section links (active-section highlight via IntersectionObserver), theme toggle, reading-progress hairline.

## 4. Interactive figures

| Figure | Data | Interaction |
|---|---|---|
| Hero flywheel mark | — (decorative, `aria-hidden`) | slow rotation of attack/defense arcs; hover pauses; reduced-motion = static |
| KPI cards | table01 Overall (No Defense vs DefenseFlywheel ASR/BUR/AUR), table02 Agentvigil | count-up on view; each links to its section |
| Method flywheel | text from §3 | sticky SVG ring; scroll steps light up nodes (attacker, harness H_t, defender, DefDAG, replay/aug); also clickable step chips; mobile = stacked cards |
| Co-evolution trajectory | fig03_coevolution_main (+ fig08 runs) | stepper / play / ←→ keys; cursor + stage bands; hovering points shows values; run toggle swaps the series (artifacts only exist for the main run) |
| Round card | fig03_coevolution_artifacts | attack excerpt with highlighted spans and strategy tags; defense lines shown as `+` diff lines with comments; ΔASR chip computed from the two trajectory points of that round |
| Pareto explorer | table01 | model + utility-axis toggles; frontier recomputed per view (Overall/BUR uses the JSON `on_pareto_frontier_asr_bur` flags); hover guides + tooltip; legend toggles families |
| Heat-table | table01 | cells shaded by metric (ASR crimson ramp, utility cobalt ramp); linked hover with the Pareto chart; DefenseFlywheel row pinned |
| Transfer, ablations, case studies, cost | see §3 | see §3; every chart has a `<details>` drawer with the verbatim table |
| Positioning map | §2 text | cell click → description panel |
| BibTeX | paper.md | copy-to-clipboard with live-region confirmation |

## 5. Engineering

- Vite + TypeScript (strict) + D3 v7, no framework. `src/main.ts` mounts each section; a failure in one mount is caught and logged, so one figure can't break the page.
- `src/data.ts` statically imports `content/data/*.json` (bundled at build time). Figures in `public/figures` are referenced via `import.meta.env.BASE_URL`.
- Shared libraries (architect-owned): `src/lib/dom.ts` (h(), segmented control, data drawer), `src/lib/chart.ts` (responsiveChart with ResizeObserver, axes, Pareto staircase, countTo), `src/lib/tooltip.ts`, `src/lib/theme.ts`, `src/lib/section.ts` (sectionHead, figureCard, tt()). Styles: `src/styles/base.css`, `layout.css` (components and chart primitives), `sections.css` (architect sections).
- **File ownership:** architect owns everything except `src/sections/{generalization,ablations,casestudies,cost}.ts`, `src/charts/analysis/*` and `src/styles/analysis.css`, which the charts helper owns. Shared libs are read-only for the helper (it asks architect for changes).
- Base path: `BASE_PATH` env → `vite.config.ts` `base` (default `./`); the deploy workflow sets `/<repo>/`.
- Accessibility: landmarks and labelled sections, `role="img"` + `aria-label` on every SVG, keyboard-operable segmented controls (radiogroup + arrow keys), stepper with ←/→, focus-visible rings, AA contrast, data-table drawers as text alternatives, skip link.
- Performance: no runtime fetches; fonts self-hosted; the 11 MB `image.svg` pipeline figure is **not** used (the method figure is rebuilt as a lightweight SVG; the PNG is offered as “view original figure”).
