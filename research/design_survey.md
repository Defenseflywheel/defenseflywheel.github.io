# Design Survey & Recommendations: DefenseFlywheel Project Page

**Target:** Interactive GitHub Pages technical report for *"DefenseFlywheel: Recursive Agent Harness Hardening via Attack–Defense Co-Evolution"* (ICLR).  
**Scope:** Domain audit of agent-security & co-evolution pages, interaction patterns from frontier technical reports, and ranked design, visual, and static-engineering recommendations tailored to DefenseFlywheel.

---

## 1. Domain Audit: Agent Security, Red-Teaming & Self-Evolving Agent Pages

Live inspection of project pages across indirect prompt injection (IPI) defenses, agent security benchmarks, automated red-teaming, and self-evolving agents reveals a wide presentation gap that DefenseFlywheel can decisively own.

### 1.1 Comparative Landscape

| Project / Domain | URL | Format & Shown Artifacts | What Works | What Is Weak |
| :--- | :--- | :--- | :--- | :--- |
| **AgentDojo** (ETH Spylab & Invariant) | [agentdojo.spylab.ai](https://agentdojo.spylab.ai/) · [results](https://agentdojo.spylab.ai/results/) | MkDocs Material site; jQuery DataTables leaderboard (`Provider`, `Model`, `Defense`, `Attack`, `Utility`, `Utility under attack`, `Targeted ASR`, `Date`, `Traces`); links to [Invariant Explorer](https://explorer.invariantlabs.ai/) for execution traces. | Sortable/searchable results table; explicit disclaimer against naive ranking; verifiable tool-call trace links. | Feels like API docs, not a research story; zero visual charts (no ASR–Utility Pareto plot); "Explore →" kicks readers off-site; no defense diffing. |
| **ASB** (Agent Security Bench) | [luckfort.github.io/ASBench](https://luckfort.github.io/ASBench/) | Standard 2020 Nerfies/Bulma template (`Google Sans` + `Castoro`, `bulma-carousel`). Centered title, 5 pill buttons, emoji-headed sections, 35 static PNGs. | Quick taxonomy of attack/defense types and agent scenarios. | **0 SVGs, 0 interactive controls, 0 sortable tables.** Raster tables blur on mobile; emoji headings undercut authority; visually indistinguishable from generic conference pages. |
| **AutoDAN-Turbo** (ICLR 2025) | [autodans.github.io/AutoDAN-Turbo](https://autodans.github.io/AutoDAN-Turbo/) | Same Nerfies/Bulma template + 1 video + minimal `<select>` "Playground" switching pre-baked attack/response text pairs. | Proves a static client-side "Playground" can surface discovered strategies without a server. | Dropdown text box feels bolted on; prints raw harmful payloads with minimal safety framing; evaluation plots are static PNGs; lifelong strategy evolution over rounds is never visualized. |
| **PAIR** (Iterative Jailbreaking) | [jailbreaking-llms.github.io](https://jailbreaking-llms.github.io/) | Nerfies/Bulma template; 2 explainer videos, 8 static images, BibTeX. | Crisp headline ("in Twenty Queries") and short explainer video. | Completely passive; readers cannot step through iterative attacker–judge–target refinement turns. |
| **JailbreakBench** | [jailbreakbench.github.io](https://jailbreakbench.github.io/) | Bootstrap + DataTables leaderboard split into Open-Source vs. Closed-Source tabs + artifact links. | Standardized sortable ASR tables with reproducible artifact links. | Pure tabular utility; no visual comparisons, narrative flow, or trajectory explorer. |
| **Gray Swan Arena** | [app.grayswan.ai](https://app.grayswan.ai/) | Full-stack dark-mode competitive red-teaming platform with live challenges (including IPI / agent tracks) and leaderboards. | Credible "security ops" aesthetic framing defense as an ongoing adversarial game. | Login-gated server app, not a self-contained citable technical explainer of a defense method. |
| **Rainbow Teaming** | [sites.google.com/view/rainbow-teaming](https://sites.google.com/view/rainbow-teaming/home) | Static Google Site with summary prose and figures. | Communicates quality-diversity grid intuition cleanly. | Dated Google Sites chrome; no interactive exploration of evolved prompt archives. |
| **CaMeL, MELON, Progent, DRIFT, InjecAgent, WASP, AgentHarm, TAP** | [CaMeL](https://github.com/google-research/camel-prompt-injection) · [MELON](https://github.com/kaijiezhu11/MELON) · [Progent](https://github.com/sunblaze-ucb/progent) · [DRIFT](https://github.com/SaFoLab-WISC/DRIFT) · [InjecAgent](https://github.com/uiuc-kang-lab/InjecAgent) · [WASP](https://github.com/facebookresearch/wasp) · [AgentHarm](https://huggingface.co/datasets/ai-safety-institute/AgentHarm) · [TAP](https://github.com/RICommunity/TAP) | **No dedicated interactive project page**—only GitHub READMEs, Hugging Face dataset cards, or arXiv PDFs. | Direct jump to code, policies, and datasets for developers. | Leaves reviewers and practitioners without interactive architecture walk-throughs, Pareto comparisons, or attack/defense trace demos. |
| **Darwin Gödel Machine** & **AlphaEvolve** (Self-Evolving Agents) | [sakana.ai/dgm](https://sakana.ai/dgm/) · [DeepMind AlphaEvolve](https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/) · [Problem Repo](https://google-deepmind.github.io/alphaevolve_repository_of_problems/) | Lab research blogs with evolutionary archive visuals, dedicated AI Safety section (DGM), and companion notebooks/problem index (AlphaEvolve). | Strong editorial framing; evolutionary lineage trees make recursive self-improvement concrete; DGM foregrounds safety alongside gains. | Main blog figures/videos stay static; readers cannot click archive nodes to inspect the exact harness diff behind each score jump. |

### 1.2 Domain Takeaways
1. **Nerfies monoculture dominates security papers.** ASB, AutoDAN-Turbo, and PAIR share identical Bulma + `Google Sans` + static-carousel chrome, signaling "conference wrapper" rather than flagship research.
2. **Harness-level defenses lack interactive web explainers.** CaMeL, MELON, Progent, and DRIFT rely on READMEs, even though intercepting tool calls and isolating untrusted outputs is far clearer interactively than in two-column PDFs.
3. **Co-evolution is never playable.** Iterative methods (PAIR, AutoDAN-Turbo, DGM) freeze time into static raster plots instead of letting readers step through **attack → failure trace → harness patch → re-evaluation**.
4. **Dual-use ethics need intentional UX.** Showing sanitized/normalized attack mechanisms and sandbox disclaimers (matching DefenseFlywheel's Ethics statement) sets a higher professional bar than dumping raw jailbreak outputs.

---

## 2. Interactive Technical-Report Patterns

Frontier AI labs and visualization journals define an "interactive technical report" grammar that pairs academic rigor with tactile exploration:

* **Anthropic `transformer-circuits.pub`**: *On the Biology of a Large Language Model* ([biology.html](https://transformer-circuits.pub/2025/attribution-graphs/biology.html)) and companion overview ([Tracing the thoughts](https://www.anthropic.com/research/tracing-thoughts-language-model)). Built on `distill.template.v2` + D3 + `d3-jetpack` + `dagre`, featuring a **visual table of contents** (`visual-toc`), `<d-footnote>` / `<d-cite>` hover cards, and **text-to-graph linked attribution views** where hovering a token or node isolates causal pathways.
* **Anthropic Editorial Reports & System Cards**: *Agentic Misalignment* ([anthropic.com/research/agentic-misalignment](https://www.anthropic.com/research/agentic-misalignment)) and *Constitutional Classifiers* ([anthropic.com/research](https://www.anthropic.com/research)). Warm editorial paper ground, serif display headlines paired with clean sans body and monospace traces, **numbered sticky chapter rail** (`01 Introduction`), **inline SVG evaluation charts** (40+ SVGs), and **expandable `<Accordion>` transcript viewers** separating system prompt, environment data, `<SCRATCHPAD_REASONING>`, and executed tool calls.
* **OpenAI Research Reports**: *Learning to reason with LLMs* ([openai.com/index/learning-to-reason-with-llms](https://openai.com/index/learning-to-reason-with-llms/)) and *The Instruction Hierarchy* ([openai.com/index/instruction-hierarchy](https://openai.com/index/instruction-hierarchy/)). Crisp monochrome hierarchy, **tabbed benchmark switchers**, hover-readout scaling curves, and collapsible reasoning cards ("Thought for X seconds").
* **Distill.pub**: *Zoom In* ([distill.pub/2020/circuits/zoom-in](https://distill.pub/2020/circuits/zoom-in/)). Pioneered the **4-tier responsive layout grid** (`l-body` prose, `l-page` figures, `l-screen` full-bleed, `l-gutter` marginalia) so wide charts never get squeezed into narrow prose columns.
* **Google PAIR AI Explorables**: ([pair.withgoogle.com/explorables](https://pair.withgoogle.com/explorables/)). Proves rich **100% static client-side interactivity** via pre-computed JSON: sticky visualization + scrolling narrative cards, hover-linked coordinated views, and constrained "what-if" controls.
* **Observable & Observable Plot**: ([observablehq.com](https://observablehq.com/)). Emphasizes **small multiples**, **direct curve labeling** over distant legends, subtle gridlines, and tabular numerals (`tabular-nums`).

### Concrete Interaction Patterns to Reuse

| Pattern | Precedent | Static Implementation | DefenseFlywheel Application |
| :--- | :--- | :--- | :--- |
| **Sticky Figure + Scrollytelling** | Distill, PAIR | `position: sticky` canvas + `IntersectionObserver` step cards + D3 transitions. | Walking through Attack Evolution → Failure Diagnosis → Harness Patch → Dual Validation → Pruning. |
| **Hover-Linked Coordinated Views** | Transformer Circuits, PAIR | Shared typed state (`activeModel`, `activeRound`, `activeDefense`) cross-highlighting paired SVGs. | Linking ASR–BUR/AUR Pareto frontier with per-model deltas and round trajectories. |
| **Segmented Series & Facet Toggles** | OpenAI o1, Anthropic | Pill controls (`Native` vs. `Evolved`, `BUR` vs. `AUR`, 5 victim models, seed bands). | Comparing 5 models, 4 AgentDojo suites, and adaptive attacks without visual clutter. |
| **Step-Through Timeline Scrubber** | PAIR, Distill | Play/Pause + `R0 → Rn` stepper + arrow keys over pre-computed round JSON. | Replaying co-evolution rounds to watch ASR collapse as harness patches accumulate. |
| **Expandable Trace & Diff Cards** | Anthropic Misalignment | Collapsible panels with highlighted injection spans, tool calls, and `+ / -` patch diffs. | Showing a base-harness compromise vs. evolved-harness block on the same task. |
| **Margin Side-Notes & Glossary Popovers** | Distill (`l-gutter`) | Wide-screen right margin notes collapsing to inline popovers below `1280px`. | Defining `ASR`, `BUR`, `AUR`, and adaptive attacker protocols right in context. |
| **Numbered Sticky TOC** | Anthropic Research | Left rail (`01 Overview`, `02 Flywheel`, ...) synced via `IntersectionObserver`. | Fast reviewer navigation to Results, Transfer, Ablations, Ethics, and BibTeX. |

---

## 3. Ranked Design Recommendations (Beyond Copying)

Rather than cloning Anthropic's blog or AgentDojo's table, design around what makes **DefenseFlywheel** distinct: a *recursive, executable-harness co-evolution loop* that hardens prompts, validators, and tool-control logic while keeping the underlying LLM frozen.

### 1. Interactive "Co-Evolution Flywheel" Scrollytelling + Playable Step-Through *(Signature Centerpiece)*
Replace static pipeline diagrams with a **sticky SVG flywheel** driven by both scroll steps and manual round controls (`Round 0 → Final`). Stepping through illuminates the active phase (**Attack Evolution** vs. **Defense Evolution**), ticks synchronized KPIs (e.g., AgentDojo Banking mean ASR `36.3% → 3.2%`, stable BUR, higher AUR) straight from `content/data/*.json`, and lets readers click any module (Attacker, Frozen Victim LLM, Trace Diagnoser, Harness Patcher, Dual Validator) to inspect its role.

### 2. Thesis-First Asymmetric Hero (Breaking the Nerfies Mold)
Replace the centered Bulma title + wall-of-text abstract with a crisp asymmetric hero:
* Title, authors/affiliations (with internship & correspondence notes), 2-sentence thesis, action buttons (`Paper`, `arXiv`, `Code`, `BibTeX` — clearly marked TODO where pending), and a restrained **Controlled Sandbox Research** notice echoing the manuscript disclaimer.
* Immediately below/beside: **3–4 live metric cards** (`36.3% → 3.2%` Mean ASR across 5 models; `77.5% → 20.0%` against unseen adaptive attacker; `Frozen Base LLM`; `Zero-Retrain Cross-Model & Cross-Suite Transfer`) paired with a compact animated ASR–Utility sparkline preview.

### 3. Linked ASR–Utility Pareto Frontier Explorer *(Fixing AgentDojo's Main Gap)*
Plot **Attack Success Rate (ASR ↓)** vs. **Benign Utility (BUR ↑) / Utility Under Attack (AUR ↑)** in an interactive D3 canvas:
* Shade and label the **Ideal Security–Utility Corner** with clear directional cues and an optional Pareto frontier hull.
* Provide toggles for **Victim Model** (5 models + mean), **Utility Axis** (`BUR` vs. `AUR`), and **Attack Suite** (`Native` vs. `Evolved`).
* Hovering any baseline (e.g., CaMeL, MELON, Progent, DRIFT, prompt defenses) draws dashed projection lines to both axes and reports exact security/utility deltas vs. DefenseFlywheel.

### 4. Narrative Co-Evolution Trajectory with Annotated "Patch Events"
Turn round-by-round co-evolution plots into a **synchronized dual-track timeline**: top track for ASR (showing attacker breakthroughs followed by hardening drops), bottom track for BUR/AUR stability (with an optional **3-seed variance band** from the GPT-4o multi-seed runs). Interactive round markers reveal what changed at each step (attack mechanism discovered vs. harness patch accepted/pruned), tying quantitative curves directly to qualitative milestones.

### 5. Split-Pane "Base vs. Hardened Harness" Trace & Diff Viewer *(Unique Differentiator)*
No existing prompt-injection page lets readers inspect **executable harness evolution** directly. Build a static JSON-driven split-pane viewer:
* **Case-study tabs:** AgentDojo Banking, OpenClaw, VisualWebArena/WASP.
* **Before vs. After comparison:** shows the benign user task, the tool output with a **normalized/sanitized injection span** highlighted in muted crimson (honoring the paper's dual-use disclosure boundary—no raw weaponizable payloads), the agent's tool-call trajectory, and the **evolved harness patch diff** tagged by surface (`Prompt`, `Validator`, `Tool-Control Logic`), making clear *how* the malicious call was intercepted without breaking benign execution.

### 6. Interactive Transfer Heatmaps & Dumbbell Delta Plots
Highlight zero-retrain generalization across models, suites, unseen attacks, and Gray Swan IPI Arena:
* **Cross-Model Matrix** (Evolved-on × Evaluated-on): hovering a cell highlights row/column headers, displays exact ASR + reduction vs. undefended baseline, and toggles `ASR` / `BUR` / `AUR`.
* **Cross-Suite & Cross-Attack Dumbbell Plots:** paired before/after dots connected by delta bars make jumps like `77.5% → 20.0%` dramatically easier to scan than clustered bar charts.

### 7. Ablation & Deployment-Cost Trade-Off Panel
Directly answer two reviewer questions—*why harness-level evolution beats prompt-only optimization*, and *what it costs in production*:
* Interactive slope/dumbbell chart comparing full DefenseFlywheel vs. prompt-only evolution and component ablations across ASR and BUR/AUR.
* Companion **Evolution-Time Cost vs. Deployment-Time Overhead** breakdown (token/latency overhead on matched benign tasks).

### 8. Contextual Margin Side-Notes & Metric Popovers
Use Distill-style right-margin notes (`≥ 1400px`) collapsing to inline tap/hover popovers on smaller screens to define `ASR`, `BUR`, `AUR`, `Harness Surface`, and `Adaptive Attacker` right where first mentioned.

### 9. Filterable Related-Work Positioning Matrix
Summarize positioning against CaMeL, MELON, Progent, DRIFT, AutoDAN-Turbo, PAIR, and DGM in a compact interactive capability grid (`Frozen Base LLM`, `Executable Harness Patches`, `Automated Co-Evolution`, `Cross-Model Transfer`, `Utility-Preserving`), with expandable 1–2 sentence distinctions per row.

### 10. Responsible-Disclosure Callout, Data Provenance Drawers & One-Click BibTeX
Close with high-trust scholarly polish:
* **Ethics & Limitations** callout summarizing sandboxed synthetic evaluation, omission of offensive payload corpora, and false-blocking caveats.
* Collapsible **"View exact table"** `<details>` drawers under major charts so fact-checkers can verify every number to the decimal.
* Anchor-linkable headings (`#flywheel`, `#pareto`, `#transfer`, `#traces`, `#bibtex`) and one-click **Copy BibTeX**.

---

## 4. Recommended Visual Language: "Editorial Security Lab"

Break cleanly from both Nerfies academic defaults and neon-on-black hacker clichés by pairing editorial warmth with systems-engineering precision.

* **Typography:**
  * *Headings:* **`Newsreader`** or **`Source Serif 4`** (weights 500–600, tight `-0.02em` tracking) for authoritative technical-report presence.
  * *Body & UI:* **`Inter`** (`17px` at `1.65` line-height, `68ch` prose measure).
  * *Metrics, Code Diffs & Tool Traces:* **`JetBrains Mono`** with **`font-variant-numeric: tabular-nums`** everywhere numbers animate or align.
* **Semantic Color Palette (Light Default + First-Class Dark Mode):**
  Use consistent, colorblind-safe semantics across every chart, flywheel phase, and trace highlight—always paired with shape or stroke differences (solid vs. dashed) and WCAG AA (`≥ 4.5:1`) contrast:

| Semantic Role | Light Mode (Warm Alabaster) | Dark Mode (Obsidian Lab) | Usage |
| :--- | :--- | :--- | :--- |
| **Page Ground / Elevated Card** | `#FAF9F6` / `#FFFFFF` (`#F3F1EC` inset) | `#0F1115` / `#171A21` (`#1E222B` inset) | Reading surface, chart frames, trace panes |
| **Hairline Border / Gridline** | `#E4E0D8` | `#2A2F3A` | Dividers, subtle chart axes |
| **Primary / Secondary Ink** | `#16181D` / `#555B66` | `#ECEEF2` / `#9AA3B2` | Body copy, captions, tick labels |
| **DefenseFlywheel (Hardened)** | `#0F766E` (Signal Teal) | `#2DD4BF` (Luminous Teal) | Defense phase, evolved curves, accepted diffs |
| **Attack / Injection / Risk** | `#BE123C` (Muted Crimson) | `#FB7185` (Coral Rose) | Attack phase, ASR series, injection spans |
| **Utility / Benign** | `#1D4ED8` (Cobalt) | `#818CF8` (Periwinkle) | BUR/AUR curves, benign markers |
| **Competing Baselines** | `#94A3B8` (Slate, deepens on hover) | `#64748B` (Muted Slate) | Background series that recede until inspected |

  Respect `prefers-color-scheme` with a persisted header toggle (`localStorage`) and honor `prefers-reduced-motion` across all D3 transitions.
* **Layout Grid (Distill 4-Tier Rhythm):** `--col-body: min(68ch, 100%)`, `--col-page: min(1040px, 94vw)` for charts/heatmaps, `--col-wide: min(1240px, 96vw)` for split-pane trace/diff viewers, plus collapsible left sticky TOC (`≥ 1280px`) and right sidenote gutter (`≥ 1400px`), verified down to `375px` mobile.

---

## 5. Static Tech Suggestions for GitHub Pages

The repository already initializes **Vite + TypeScript + D3 (`^7.9.2`)**, which fits a zero-server GitHub Pages architecture cleanly:

1. **Lean Vanilla TypeScript + D3 v7 Modules:** Avoid heavy SPA framework overhead (`< 120 KB` gzipped bundle). Mount each interactive chart via a clean TS module (`mountParetoChart(el, data, store)`) wired to a lightweight typed pub/sub state store (`EventTarget`) for hover-linked cross-highlighting. Add `@observablehq/plot` only if faceted small-multiples materially reduce code; D3 v7 gives full control over custom flywheel and Pareto transitions.
2. **Single-Source JSON Data Binding:** Import `content/data/*.json` via Vite static ES imports so every hero KPI, chart, tooltip, and `<details>` data table reads directly from verified paper data with zero hardcoded duplicates.
3. **GitHub Pages Base-Path Safety:** Drive `base` in `vite.config.ts` from `process.env.VITE_BASE ?? './'` and prefix any `public/figures/*.svg` references with `import.meta.env.BASE_URL` so both `vite preview` and `https://<user>.github.io/<repo>/` resolve assets cleanly.
4. **Native `IntersectionObserver` + `ResizeObserver`:** Drive scrollytelling steps and active-TOC highlighting via `IntersectionObserver` (zero scroll-jacking jank) and re-layout SVGs smoothly via `ResizeObserver` rather than CSS bitmap scaling.
5. **Structured HTML Trace/Diff Renderer:** Render pre-segmented JSON tokens (`added`, `removed`, `context`, `injection`, `tool_call`) directly with semantic CSS classes instead of shipping a heavy syntax-highlighting library.
6. **Built-In Accessibility:** Provide `aria-label` summaries on SVG charts, keyboard navigation (`Tab`, `ArrowLeft`/`ArrowRight`) on steppers/tabs, and collapsible numeric tables beneath charts for screen-reader users and fact-checkers.
