# Content & Figures Index (`DefenseFlywheel` Project Page)

This directory contains all manuscript-verified prose, structured datasets, and converted figure assets extracted from the authoritative manuscript at `/Users/fuwenjie.jackie/orca/projects/iclr26/ICLR_manuscript` (`main.tex` and its active `\input{}` files; all `*_old.tex`, `*_draft.tex`, `iclr2027_conference.*`, and parent-directory files were ignored).

---

## 1. Prose Digest

| File | Description | Manuscript Source |
| :--- | :--- | :--- |
| `content/paper.md` | Full structured digest: metadata, authors/affiliations/footnotes, verbatim abstract, contributions, related work, methodology, all experiment setups & headline numbers, verbatim limitations & ethics statement, BibTeX | `main.tex` + all active `\input{}` files |

---

## 2. Structured Data (`content/data/*.json`)

Every JSON file follows a consistent schema with `id`, `title`, `caption` (verbatim), `source` (file, label, compiled number, provenance), `units`, `columns`, and `rows` (plus nested `matrices` / `per_round_usd` where applicable).

| JSON File | Paper Table / Figure | LaTeX Label & Source | Provenance |
| :--- | :--- | :--- | :--- |
| `table01_main_banking.json` | Table 1 & Figure 1 | `tab:main` (`4.Experiments.tex`), `fig:main-asr-utility` (`1.Introduction.tex`) | Verbatim from LaTeX table; Pareto frontier & defense families verified against `defenseflywheel_asr_bur_refined.pdf` |
| `fig03_coevolution_main.json` | Figure 3 (Top) | `fig:coevolution` (`agentdojo_coevolution_figure.tex`) | Recovered from exact vector coordinates of `images/agentdojo_coevolution.pdf`; verified against Fig. 4(a) and prose (`D3` = 9.3%) |
| `fig03_coevolution_artifacts.json` | Figure 3 (Bottom) | `fig:coevolution` (`agentdojo_coevolution_strategies_candidate_b.tex`) | Verbatim schematic attack ($A_1$–$A_5$) & defense ($D_1$–$D_5$) artifacts, strategy tags, highlights, and comments |
| `table02_cross_attack.json` | Table 2 | `tab:cross-attack-full` (`4.Experiments.tex`) | Verbatim from LaTeX table; 4-attack `static_mean` derived & verified against prose (51.6% → 7.7% ASR, 51.6% AUR) |
| `table03_table12_cross_scenario.json` | Table 3, Table 12 & Figure 10 | `tab:cross-scenario` (`4.Experiments.tex`), `tab:cross-scenario-full` & `fig:cross-scenario-asr-bur` (`7.Appendix.tex`) | Verbatim from LaTeX tables; Pareto frontier verified against `cross_scenario_asr_bur.pdf` |
| `table04_fig09_cross_model.json` | Table 4 & Figure 9 | `tab:cross-model` (`4.Experiments.tex`), `fig:cross-model-transfer` (`7.Appendix.tex`) | Summary rows verbatim from `tab:cross-model`; full 7×7 ASR/AUR/BUR matrices extracted from embedded text of `images/cross_model/cross_model_raw_compact.pdf` |
| `fig04a_ablation_harness_vs_prompt.json` | Figure 4(a) | `fig:ablation-propagation` (`4.Experiments.tex`) | Recovered from exact vector coordinates of `images/harness_vs_prompt_manual.pdf` |
| `fig04b_ablation_coarse_to_fine.json` | Figure 4(b) | `fig:ablation-parallel` (`4.Experiments.tex`) | Recovered from exact vector bar heights of `images/cross_attack_diversity_fix_manual.pdf` |
| `fig04c_ablation_replay_augmentation.json` | Figure 4(c) | `fig:ablation-optimizer` (`4.Experiments.tex`) | Recovered from exact vector bar heights of `images/replay_augmentation_manual.pdf` |
| `fig04d_ablation_patch_dag.json` | Figure 4(d) | `fig:ablation-sender` (`4.Experiments.tex`) | Recovered from exact vector coordinates of `images/patch_dag_ablation_manual.pdf` (**see Ambiguity #2**) |
| `fig04e_ablation_coevolution_fixed_bank.json` | Figure 4(e) | `fig:ablation-coevolution` (`4.Experiments.tex`) | Verbatim from manuscript's `scripts/ablation/coevolution_fixed_bank.json` |
| `table05_openclaw_dtap.json` | Table 5 | `tab:openclaw-dtap` (`4.Experiments.tex`) | Verbatim from LaTeX table (**see Ambiguity #3**) |
| `table06_fig06a_evolution_cost.json` | Table 6 & Figure 6(a) | `tab:evolution-cost`, `fig:cost-evolution` (`7.Appendix.tex`) | Component totals verbatim from LaTeX table; per-round breakdown recovered from exact bar heights of `images/cost_evolution.pdf` (sums match Table 6 to $0.001) |
| `table07_fig06b_deployment_overhead.json` | Table 7 & Figure 6(b) | `tab:deployment-overhead`, `fig:cost-evolution` (`7.Appendix.tex`) | Table metrics verbatim from LaTeX table; stacked token composition recovered from exact bar heights of `images/cost_evolution.pdf` |
| `table08_openclaw_coevolution.json` | Table 8 | `tab:openclaw-coevolution` (`7.Appendix.tex`) | Verbatim from LaTeX table |
| `table09_openclaw_payment_audit.json` | Table 9 | `tab:openclaw-payment-audit` (`7.Appendix.tex`) | Verbatim from LaTeX table |
| `table10_fig05_fig07_wasp.json` | Table 10, Figure 5 & Figure 7 | `tab:wasp-case-study`, `fig:case_wasp`, `fig:wasp-tradeoff` (`4.Experiments.tex`, `7.Appendix.tex`) | Verbatim from LaTeX table; Pareto frontier verified against `wasp_asr_aur_figure.pdf` |
| `fig08_supplementary_coevolution_runs.json` | Figure 8 | `fig:supplementary-coevolution-runs` (`7.Appendix.tex`) | Recovered from exact vector coordinates of pages 1–3 of `images/supplementary_coevolution_runs.pdf` (**see Ambiguity #5**) |
| `table11_attack_mechanism_correspondence.json` | Table 11 | `tab:attack-mechanism-correspondence` (`7.Appendix.tex`) | Verbatim from LaTeX table + execution counts from Appendix E.2 prose |
| `table13_gray_swan_transfer.json` | Table 13 | `tab:gray-swan-transfer` (`7.Appendix.tex`) | Verbatim from LaTeX table + protocol & 95% CI from Appendix I prose |
| `proposer_contracts.json` | Figures 11, 12, 13 | `fig:skill-defense-agentdojo`, `fig:prompt-defense-refinement`, `fig:skill-defense-wasp` (`proposer_skills_prompts.tex`) | Normalized defense proposer skills & feedback-conditioned refinement prompt from Appendix K |

---

## 3. Converted Figures (`public/figures/`)

All PDFs in `images/` (including `images/cross_model/`) were converted via PyMuPDF (`fitz`) to **SVG** (`text_as_path=True`, so embedded math/matplotlib fonts render identically in all browsers) and **2×–3× PNG** fallbacks. Multi-page `supplementary_coevolution_runs.pdf` was split into three per-run files.

| Asset Base Name (`.svg` + `.png`) | Manuscript PDF Source | Paper Figure & Section | Notes |
| :--- | :--- | :--- | :--- |
| `defenseflywheel_asr_bur_refined` | `images/defenseflywheel_asr_bur_refined.pdf` | Figure 1 (`1.Introduction.tex`, `fig:main-asr-utility`) | 5-LLM average ASR–BUR Pareto scatter |
| `image` | `images/image.pdf` | Figure 2 (`3.Methodology.tex`, `fig:pipeline`) | Pipeline architecture diagram. **Perf note:** `image.svg` is 11.2 MB due to 16 embedded raster icons in `image.pdf`; prefer `image.png` (514 KB, 1950×834) or an interactive vector rebuild on the web page |
| `agentdojo_coevolution` | `images/agentdojo_coevolution.pdf` | Figure 3 top (`agentdojo_coevolution_figure.tex`, `fig:coevolution`) | Main GPT-4o 5-round co-evolution curves |
| `harness_vs_prompt_manual` | `images/harness_vs_prompt_manual.pdf` | Figure 4(a) (`4.Experiments.tex`, `fig:ablation-propagation`) | Ablation I: Harness vs. Prompt |
| `cross_attack_diversity_fix_manual` | `images/cross_attack_diversity_fix_manual.pdf` | Figure 4(b) (`4.Experiments.tex`, `fig:ablation-parallel`) | Ablation II: Coarse-to-fine vs. Single-stage |
| `replay_augmentation_manual` | `images/replay_augmentation_manual.pdf` | Figure 4(c) (`4.Experiments.tex`, `fig:ablation-optimizer`) | Ablation III: Attack Replay & Augmentation |
| `patch_dag_ablation_manual` | `images/patch_dag_ablation_manual.pdf` | Figure 4(d) (`4.Experiments.tex`, `fig:ablation-sender`) | Ablation IV: Rewrite vs. +Patch vs. +DAG |
| `coevolution_fixed_bank` | `images/coevolution_fixed_bank.pdf` | Figure 4(e) (`4.Experiments.tex`, `fig:ablation-coevolution`) | Ablation V: Fixed-bank vs. Co-evolution |
| `wasp_asr_aur_figure` | `images/wasp_asr_aur_figure.pdf` | Figure 5 (`4.Experiments.tex`, `fig:case_wasp`) | WASP ASR–AUR Pareto scatter (main text) |
| `cost_evolution` | `images/cost_evolution.pdf` | Figure 6 (`7.Appendix.tex`, `fig:cost-evolution`) | (a) Evolution-time cost & (b) Deployment input composition |
| `wasp_tradeoff` | `images/wasp_tradeoff.pdf` | Figure 7 (`7.Appendix.tex`, `fig:wasp-tradeoff`) | WASP ASR–AUR Pareto scatter (Appendix D, compact version) |
| `supplementary_coevolution_runs_run1` / `_run2` / `_run3` | `images/supplementary_coevolution_runs.pdf` (pages 1–3) | Figure 8 (`7.Appendix.tex`, `fig:supplementary-coevolution-runs`) | 3 additional GPT-4o random-seed co-evolution trajectories |
| `cross_model_raw_compact` | `images/cross_model/cross_model_raw_compact.pdf` | Figure 9 (`7.Appendix.tex`, `fig:cross-model-transfer`) | 6×6 (+No defense, +Mean) cross-model ASR/AUR/BUR heatmaps |
| `cross_scenario_asr_bur` | `images/cross_scenario_asr_bur.pdf` | Figure 10 (`7.Appendix.tex`, `fig:cross-scenario-asr-bur`) | Cross-scenario transfer ASR–BUR Pareto scatter |
| `main_exp_asr_benign_utility` | `images/main_exp_asr_benign_utility.pdf` | *(Unused in current `main.tex`)* | Legacy/commented-out variant of Figure 1; converted for completeness but **do not use** over `defenseflywheel_asr_bur_refined` |

---

## 4. Ambiguities, Discrepancies & Flags for the Site Builder

1. **Venue & Acceptance Status (`main.tex` L3 & L205):** `main.tex` loads `iclr2027_conference.sty` with `\iclrfinalcopy` uncommented, which makes the PDF non-anonymous (full author names, affiliations, emails, GitHub URL) and prints `"Published as a conference paper at ICLR 2027"` in the page header. Since ICLR 2027 is a future venue, do not assert peer-reviewed acceptance on the project page without author confirmation—label the badge conservatively (e.g., *"ICLR 2027 Preprint / Manuscript"* or mark the venue badge as configurable).
2. **Ablation IV (`+Patch`) Final ASR Discrepancy (Figure 4(d) vs. Section 4.5 prose):**
   - In `images/patch_dag_ablation_manual.pdf`, the plotted curves at step 5 are: `Rewrite = 47.0%`, `+Patch = 11.0%`, `+DAG = 9.0%` (with step 4: `Rewrite = 45.0%`, `+Patch = 12.0%`, `+DAG = 11.4%`).
   - In `4.Experiments.tex` line 424, the prose states: *"Patch-based evolution converges to an ASR of 13%, compared with approximately 47% when the entire defense is rewritten at each round"*.
   - **Recommendation:** Plot the exact curve points from `fig04d_ablation_patch_dag.json` (which match Figure 4(d) visually) and avoid repeating the conflicting `13%` figure in chart annotations unless noting the manuscript text.
3. **OpenClaw Table 5 `Average` Row Rounding (`4.Experiments.tex` L461):** Table 5 reports the 10-domain average row as `40.5 / 29.5 / 30.0 / 10.5 / 86.5 / 86.5 / 71.5 / 76.0` (all rounded to the nearest 0.5%). The raw arithmetic mean of the 10 rounded domain rows is `40.6 / 29.4 / 29.9 / 10.6 / 86.25 / 86.25 / 71.5 / 75.75` (all within ≤0.25 pp). Always display the verbatim Table 5 `average_row` numbers so the page matches the paper exactly.
4. **Capitalization & Naming Variants Across Tables/Figures:**
   - Method name: `DefenseFlywheel` (title, abstract, prose, Figs. 1 & 5) vs. `Def-Flywheel` (Tables 1–3) vs. `Def-FlyWheel` (Tables 7, 10, 12) vs. `DefenseFlyWheel` (Figs. 7 & 10). Use canonical **`DefenseFlywheel`** everywhere in site UI.
   - Model names: `GPT-5.6-sol` (Tables 1 & 4, Fig. 9) vs. `GPT-5.6 Sol` (Section 4.6.1, Appendix C); `DeepSeek-V4-Pro` / `DS-V4-Pro` / `V4-Pro`; `DeepSeek-V4-Flash` / `DS-V4-Flash` / `V4-Flash`.
   - Adaptive attack name: `AGENTVIGIL` (prose) vs. `Agentvigil` (Table 2 column header).
5. **Unused Auxiliary Files in Manuscript Directory:**
   - `agentdojo_coevolution_runs_table.tex` is present in the manuscript directory but **not `\input{}`ed** in `main.tex` or `7.Appendix.tex`, and contains older numbers that disagree with Figure 8 (`supplementary_coevolution_runs.pdf`) and Appendix E.1 prose (e.g., Run 1 stops at Round 4 and Run 3 Round 5 is 20.0% instead of 9.8%). It was ignored; `fig08_supplementary_coevolution_runs.json` follows Figure 8 and Appendix E.1 verbatim.
   - `images/main_exp_asr_benign_utility.pdf` is unused in active `main.tex` (superseded by `images/defenseflywheel_asr_bur_refined.pdf`).
   - `2.Preliminary.tex` is `\input{}`ed in `main.tex` but is an empty 0-byte file.
6. **Table 1 vs. Table 4 In-Domain Numbers (Intentional Protocol Difference):** In-domain ASR/AUR values in Table 4 & Figure 9 (e.g., GPT-4o 17.3% ASR) differ from Table 1 (GPT-4o 5.9% ASR) because Table 4 re-evaluates all 6×6 pairs under a single shared 11-attack bank (5 native + 6 late-gen evolved attacks from all 6 source models), whereas Table 1 evaluates each victim model on its own 10-attack bank. Make sure the cross-model chart tooltip/subtitle notes the shared 11-attack bank so readers are not confused.
7. **Large `image.svg` File Size:** `public/figures/image.svg` is 11.2 MB because `images/image.pdf` embeds 16 high-resolution raster graphics. Use `public/figures/image.png` (514 KB, crisp 1950×834) if embedding the static architecture diagram, or build a lightweight interactive SVG diagram for the pipeline explainer.
8. **External Links:** The manuscript provides `https://github.com/microsoft/DefenseFlywheel` for code and data and `https://huggingface.co/datasets/sureheremarv/ipi_arena_attacks` for the Gray Swan IPI Arena subset. No arXiv ID, OpenReview URL, or HuggingFace model/dataset URL for DefenseFlywheel itself appears in `main.tex`—mark paper PDF / arXiv links as TODO placeholders where appropriate.
9. **Table 1 `Overall` BUR Column vs. Unweighted 5-Model Mean (`4.Experiments.tex` L56–64):** Four baseline `Overall` BUR values in Table 1 (`Tool Filter`: `42.2` vs. 5-model mean `41.0`; `Repeat Prompt`: `87.0` vs. `88.0`; `PIGuard`: `84.5` vs. `84.24`; `PROGENT`: `81.6` vs. `80.74`) differ slightly from the unweighted average of the five displayed per-model BUR columns, and Figure 1 (`defenseflywheel_asr_bur_refined.pdf`) plots the verbatim Table 1 `Overall` column values (`42.2`, `87.0`, `84.5`, `81.6`). **Do not recompute `Overall` from the five model columns**—always read `overall_asr`, `overall_aur`, and `overall_bur` directly from `table01_main_banking.json` so the site matches Table 1 and Figure 1 exactly.

