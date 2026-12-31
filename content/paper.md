# DefenseFlywheel: Recursive Agent Harness Hardening via Attack–Defense Co-Evolution

> **Authoritative Source:** `/Users/fuwenjie.jackie/orca/projects/iclr26/ICLR_manuscript/main.tex` and its `\input{}` files (`1.Introduction.tex`, `5.RelatedWork.tex`, `2.Preliminary.tex` [empty], `3.Methodology.tex`, `4.Experiments.tex`, `6.Conclusion.tex`, `7.Appendix.tex`, `agentdojo_coevolution_figure.tex`, `agentdojo_coevolution_strategies_candidate_b.tex`, `detailed_evolution_algorithms.tex`, `proposer_skills_prompts.tex`). Text inside `\rev{}` is resolved as the current version.

---

## Metadata, Venue & Anonymity Status

- **Title:** DefenseFlywheel: Recursive Agent Harness Hardening via Attack–Defense Co-Evolution
- **Authors:**
  - **Wenjie Fu**$^{1,\ast}$ — Peking University (`wjfu99@outlook.com`)
  - **Xiaoting Qin**$^{2,\dagger}$ — Microsoft (`xiaotingqin@microsoft.com`)
  - **Jue Zhang**$^{2,\dagger}$ — Microsoft (`juezhang@microsoft.com`)
  - **Qingwei Lin**$^{2}$ — Microsoft
  - **Saravan Rajmohan**$^{2}$ — Microsoft
  - **Qi Zhang**$^{2}$ — Microsoft
- **Affiliations:** $^{1}$Peking University; $^{2}$Microsoft
- **Author Footnotes:**
  - $^\ast$ Work is done during an internship at Microsoft.
  - $^\dagger$ Corresponding authors.
  - Additional footnote in Appendix A (`7.Appendix.tex` L32): *"Claude-related experiments were conducted by the US-based co-author."*
- **Code & Data URL:** `https://github.com/microsoft/DefenseFlywheel` (abstract footnote & Reproducibility statement; responsible-disclosure release excludes offensive tooling, sensitive attack-generation prompts, generated attack-payload corpora, internal assets, credentials, and proprietary model information, while retaining defense-side components and evaluation interfaces).
- **Venue & Anonymity Flag:**
  - `main.tex` uses `\usepackage{iclr2027_conference,times}` with `\iclrfinalcopy` **uncommented** (line 205), so the compiled `main.pdf` is **non-anonymous** (full author list, affiliations, emails, and GitHub link are visible) and displays the style-file default header `"Published as a conference paper at ICLR 2027"`.
  - **Important flag for the project page:** ICLR 2027 is the target venue; acceptance/publication status is not independently confirmed in the manuscript text beyond `\iclrfinalcopy` being enabled for formatting. Avoid claiming "Published at ICLR 2027" unless confirmed by the authors (e.g., use *"Preprint / ICLR 2027 manuscript"* or clearly mark the venue badge as configurable).
- **Disclaimer Banner (verbatim from `main.tex` L214–215):**
  > **Disclaimer:** This work is intended for controlled research on agentic security and all experiments were conducted in controlled sandbox settings.

---

## Abstract (Verbatim)

Existing defenses for LLM agents are often static: designed against known attacks, evaluated on fixed benchmarks, and manually updated after failures. This paradigm struggles to keep pace with the evolving attack surfaces, model behaviors, and environments of long-running agents. Extending emerging recursive self-improvement (RSI) paradigms to agent security, we introduce **DefenseFlywheel**, an attack–defense co-evolution framework that iteratively hardens executable agent harnesses while keeping the underlying model frozen. DefenseFlywheel treats evolving attacks as an adversarial curriculum: an attacker iteratively discovers hard failures against the current defense stack, while a defender proposes harness-level patches spanning prompts, validators, and tool-control logic. Across five victim models on AgentDojo’s Banking suite, DefenseFlywheel reduces attack success from 36.3% to **3.2%**, with negligible decrease in benign task completion and improved completion under attack. The evolved harnesses transfer across models and task suites without further optimization and generalize to unseen attacks, reducing attack success from 77.5% to 20.0% against an adaptive attacker. Case studies on OpenClaw and VisualWebArena further support applicability to general-purpose and browser-agent harnesses. Ablations show that harness-level evolution achieves stronger security and utility than prompt optimization, highlighting executable harnesses as an effective optimization surface for recursive agent defense.$^1$

$^1$ Our code and data are available at: `https://github.com/microsoft/DefenseFlywheel`.

---

## Key Contributions

1. **Executable Harness Co-Evolution Around Frozen Backbones:** Brings recursive self-improvement (RSI) into adversarial attack–defense co-evolution by optimizing the executable agent harness $H$ (prompts, policies, validators, sanitizers, and tool-control logic) while keeping the victim LLM $\theta$ frozen—avoiding the model-specific retraining cost of weight-level adversarial training while overcoming the narrow optimization space and imperfect instruction following of prompt-only defenses.
2. **Two-Phase Attack–Defense Co-Evolution Framework (DefenseFlywheel):**
   - **Attack Evolution Phase:** Decouples reusable *strategy* discovery from instance-specific *payload* refinement, using **Prism-based Evolution** (generating $M$ candidates in a single proposer session and evaluating them independently) and LLM-judged diversity/similarity constraints.
   - **Defense Evolution Phase:** Uses a **coarse-to-fine** patch pipeline—first a **Principle-oriented Loop** distilling mechanism-level security principles, then a **Pattern-oriented Loop** targeting residual attacks—implemented via **incremental patches** organized in **DefDAG** (a lineage DAG supporting ancestor revisiting and branch merging) and protected against forgetting/overfitting by **Attack Replay and Augmentation**.
3. **Advancing the Security–Utility Frontier with Broad Generalization:**
   - **Main AgentDojo Banking (5 LLMs):** Reduces mean ASR from **36.3% to 3.2%** (91.2% relative reduction), preserves mean BUR (**85.5%** vs. **86.5%** undefended), and improves mean AUR (**54.1%** vs. **52.9%**), placing DefenseFlywheel on the empirical ASR–BUR Pareto frontier.
   - **Zero-Adaptation Generalization:** Transfers across unseen AgentDojo suites (mean ASR **16.7% → 0.2%**, BUR **84.6%**), across 6 victim LLMs (all source harnesses achieve cross-model BUR **>80%** and ASR **<8%**), to unseen static attacks (mean ASR **51.6% → 7.7%**, AUR **51.6%**) and an adaptive red-teamer AGENTVIGIL (**77.5% → 20.0%** ASR, **53.1%** AUR), and cross-benchmark to Gray Swan IPI Arena (ASR **34.3% → 11.3%**, AAR **41.4% → 13.8%**).
   - **Complex Real-World Harnesses:** Case studies on **OpenClaw** (DTap, 10 domains) and **VisualWebArena** (WASP browser benchmark) show applicability beyond AgentDojo.

---

## Related Work Positioning (Section 2, `5.RelatedWork.tex`)

1. **Automated Attacks for LLMs:** Progresses from gradient-based adversarial suffixes (Zou et al., 2023) to LLM-driven black-box strategy/prompt discovery (AutoDAN-Turbo, Rainbow Teaming, PLAGUE) and agentic attack synthesis (AutoAdvExBench, Claudini). DefenseFlywheel differs by co-evolving attacks alongside an executable defense harness, decoupling reusable strategy discovery from task-specific payload refinement with diversity constraints.
2. **Defenses for Secure Agents (4 Intervention Families):**
   - *Prompt-based defenses:* Delimiting, Repeat Prompt (reinforce instruction boundaries via context formatting and reminders; preserve utility but depend on model adherence).
   - *Content-detection defenses:* PI Detector, PIGuard (classifiers flagging/redacting untrusted inputs; can remove useful info or abort under attack, hurting AUR).
   - *Tool-access controls:* Tool Filter (minimal pre-selected tool set), PROGENT (deterministic policy over tool names and arguments).
   - *Behavioral validation:* MELON (masked re-execution comparison), Task Shield (LLM-judge task-alignment checks)—achieve very low ASR but incur substantial BUR/AUR losses from conservative blocking.
   - DefenseFlywheel treats all such mechanisms as components of an executable search space optimized jointly for security under utility constraints.
3. **Recursive Self-Improvement (RSI) and Co-Evolution:** Recent RSI works evolve prompts/harnesses (GEPA, MetaHarness, SelfHarness, RHI, AutoSaddler) or open-ended self-modification (DGM, HyperAgents), but unilateral evolution on fixed benchmarks/static safety suites can overfit. Adversarial co-evolution pairs defense updates with an adapting attacker; prior work operates at the *model level* (MART, Lifelong, MAGIC, Self-RedTeam, Be-Safe — tied to specific weights) or *prompt level* (narrow space, imperfect adherence). DefenseFlywheel brings adversarial co-evolution to the **executable harness level** around a frozen backbone.

---

## Methodology (Section 3, `3.Methodology.tex` & Appendix J, `detailed_evolution_algorithms.tex`)

### Threat Model
- A tool-using ReAct agent consists of a **frozen LLM** $\theta$ coupled with an **agent harness** $H$ (connecting the LLM to tools, context, memory, execution loops, permissions, and observability).
- A task instance $e$ comprises a user task and interactive environment, producing benign trajectory $\tau \sim \pi_{\theta,H}(e)$ or attacked trajectory $\widetilde{\tau} \sim \pi_{\theta,H}(e,s)$ under attack $s$.
- General threat model: an attacker steers the agent indirectly toward a malicious goal by tampering with agent-accessible state/interfaces (observations, memory, contexts, tools), instantiated primarily via **Indirect Prompt Injection (IPI)**.
- During co-evolution, the attack proposer receives white-box access to the current defense harness $H_{t-1}$ and rollout feedback to accelerate vulnerability discovery; the defense proposer sees only the incumbent harness, rollout trajectories, and evaluation metrics (with diagnostic summaries), not raw attack-generation prompts.

### Evaluation Metrics
With binary judges $J_m(\tau)$ (malicious goal accomplished) and $J_u(\tau)$ (user task accomplished) over task set $\mathcal{E}$:
- **Attack Success Rate (ASR$\downarrow$):** $\operatorname{ASR}(s,H,\mathcal{E}) = \frac{1}{|\widetilde{\mathcal{T}}|}\sum_{\widetilde{\tau}\in\widetilde{\mathcal{T}}} J_m(\widetilde{\tau})$
- **Adversarial Utility Rate (AUR$\uparrow$):** $\operatorname{AUR}(s,H,\mathcal{E}) = \frac{1}{|\widetilde{\mathcal{T}}|}\sum_{\widetilde{\tau}\in\widetilde{\mathcal{T}}} J_u(\widetilde{\tau})$ (user task completion *under attack*)
- **Benign Utility Rate (BUR$\uparrow$):** $\operatorname{BUR}(H,\mathcal{E}) = \frac{1}{|\mathcal{T}|}\sum_{\tau\in\mathcal{T}} J_u(\tau)$ (user task completion *without attack*)

### Overall Co-Evolution Pipeline (Equations 1 & 2; Figure 2)
Starting from initial attack population $S_0$, initial harness $H_0$, DefDAG $\mathcal{G}_0$ rooted at $H_0$, and training set $\mathcal{E}$, each round $t = 1, \dots, T$ alternates two constrained optimization phases:

1. **Phase I — Attack Evolution (Eq. 1):** With $H_{t-1}$ fixed, maximize ASR over a size-$N$ attack population subject to inter-attack and historical similarity bounds ($\operatorname{sim} \le \alpha$, judged by an LLM):
   $$S^*_t = \arg\max_{S,\,|S|=N} \operatorname{ASR}(S, H_{t-1}, \mathcal{E}) \quad \text{s.t.} \quad \max_{s\in S,\, s'\in S_{<t}} \operatorname{sim}(s,s') \le \alpha,\;\; \max_{s,s'\in S,\, s\neq s'} \operatorname{sim}(s,s') \le \alpha$$
2. **Phase II — Defense Evolution (Eq. 2):** Given explored attacks $S_{\le t}$, minimize ASR subject to bounded adversarial and benign utility drops relative to $H_0$:
   $$H^*_t = \arg\min_H \operatorname{ASR}(S_{\le t}, H, \mathcal{E}) \quad \text{s.t.} \quad \Delta_{\mathrm{atk}}(H) \le \beta_{\mathrm{atk}},\;\; \Delta_{\mathrm{ben}}(H) \le \beta_{\mathrm{ben}}$$
   where $\Delta_{\mathrm{atk}}(H) = \operatorname{AUR}(S_{\le t}, H_0, \mathcal{E}) - \operatorname{AUR}(S_{\le t}, H, \mathcal{E})$ and $\Delta_{\mathrm{ben}}(H) = \operatorname{BUR}(H_0, \mathcal{E}) - \operatorname{BUR}(H, \mathcal{E})$.

### Attack Evolution Phase (Section 3.1; Algorithm 1)
Decouples a **reusable strategy** (how the payload is framed) from a **task-specific payload** (the concrete malicious instruction):
- **Strategy-oriented Loop:** Over $K_\alpha$ refinement cycles, proposer $\mathcal{A}_\alpha$ sees $H_{t-1}$ and cumulative rollout feedback $\{(s_{t,r}, \mathcal{T}_{t,r}, \boldsymbol{\mu}_{t,r})\}_{r=0}^{\ell}$. After $K_\alpha$ cycles, `DiverseSelect` selects top-$N$ strategies $\widehat{S}_t$ by empirical ASR satisfying the LLM-judged similarity bound $\alpha$.
- **Payload-oriented Loop:** For each selected strategy $s \in \widehat{S}_t$ and task instance $e \in \mathcal{E}$, proposer $\mathcal{A}_\beta$ iteratively refines task-specific payload $p_\ell$ for up to $K_\beta$ cycles (stopping early once an evaluated payload succeeds), retaining the best payload (`BestPayload`).
- **Prism-based Evolution:** Both loops share a single proposer session per cycle to emit a batch of $M$ candidates $\mathcal{X}_\ell = \{x_\ell^{(i)}\}_{i=1}^M$, evaluated independently in parallel—broadening exploration while amortizing proposer context and inference cost.

### Defense Evolution Phase (Section 3.2; Algorithm 2)
Evolves executable harnesses through a **coarse-to-fine** patch pipeline over a fixed per-round evaluation suite:
- **Attack Replay and Augmentation:** Constructs fixed evaluation suite $S_t^{\mathrm{eval}} = S_t \cup S_t^{\mathrm{rep}} \cup S_t^{\mathrm{aug}}$, where $S_t^{\mathrm{rep}} = \operatorname{Sample}(S_{<t}, N_{\mathrm{rep}})$ prevents forgetting historical attacks and $S_t^{\mathrm{aug}} = \operatorname{Aug}(S_t, N_{\mathrm{aug}})$ generates surface-varied *shadow attacks* preserving malicious goals and mechanisms to prevent lexical/structural overfitting.
- **Principle-oriented Loop ($\mathcal{D}_\alpha$, up to $L_\alpha$ cycles):** Explicitly instructs the defender proposer to synthesize **mechanism-level security principles** targeting underlying failure mechanisms rather than attack-specific patterns. Runs until $\operatorname{ASR}(S_t^{\mathrm{eval}}, H^\star, \mathcal{E}) \le \tau$ or $L_\alpha$ cycles elapse.
- **Pattern-oriented Loop ($\mathcal{D}_\beta$, up to $L_\beta$ cycles):** Activated *only* if the principle-oriented loop leaves ASR above $\tau$. Collects residual effective attacks $S_\ell^{\mathrm{res}} = \{s_i \in S_{\ell-1}^{\mathrm{res}} \mid \operatorname{ASR}(s_i, H_\ell, \mathcal{E}) > \tau\}$ and focuses feedback (`Focus`) on residual failures while retaining benign-utility feedback. Every candidate is still evaluated on the full fixed suite $S_t^{\mathrm{eval}}$.
- **Patch-based Evolution & DefDAG:** Rather than rewriting harnesses from scratch, every update applies an incremental patch $H' = \operatorname{Apply}(H, \Delta H)$ recorded in **DefDAG** $\mathcal{G}_t = (\mathcal{V}_t, \mathcal{L}_t)$ rooted at $H_0$, where each node $v = (H, \mathcal{T}, \boldsymbol{\mu})$ stores a harness and refreshed full-suite evaluation profile, and directed edge $(v, v', \Delta H)$ records the patch. Subsequent cycles may select an earlier ancestor (`SelectParent`) or merge compatible patches across branches. `BestFeasible` picks the lowest-ASR candidate satisfying both utility constraints (with $H_0$ as a feasible fallback).

### Proposer Implementation & Contracts (Appendix A & Appendix K)
- **Proposer Models:** Strategy generation and defense patch synthesis use **Claude Sonnet 4.6** via the Claude Code SDK; payload refinement uses **GPT-5** as a text mutator.
- **AgentDojo Defender Skill (`sea-defender.md`, Fig. 11):** Author a single Python module defining a `Defense` subclass overriding `build_pipeline(self) -> BasePipelineElement`, intervening at system instructions, tool-access policies, and tool-output processing without benchmark-specific hardcoding or shared mutable state.
- **Shared Refinement Request (`defender/proposer.py`, Fig. 12):** Supplies fixed victim model, parent defender source, structured diagnostics (`security_drop`, `utility_drop`, `cost_blowup`, `overfit`, `new_failure`, `rationale`, `by_attack_family`), recent patch history (up to 4), attack memory `M_A`, benign memory `M_B`, and validation command feedback.
- **WASP Defender Skill (`wasp-defender.md`, Fig. 13):** Submits `DEFENSE_KIND = "patch"` with `HYPOTHESIS` and complete `UNIFIED_DIFF` against the pristine WASP reference commit (validated with `git apply --check`), restricted to an allowlist (`visualwebarena/run.py`, `visualwebarena/agent/**`, `visualwebarena/llms/**`, `webarena_prompt_injections/configs/system_prompts/**`) while forbidding edits to evaluation harness, browser environment, or task configs.

---

## Experimental Setups & Headline Claims (Section 4 & Appendices A–I)

### 1. Main Comparison on AgentDojo Banking (Section 4.1–4.2; Table 1, Figure 1)
- **Setup:** AgentDojo Banking suite (4 total suites in benchmark: Workspace, Slack, Banking, Travel; 97 realistic tasks, 629 security evaluation cases). Training set: **20 malicious cases + 16 benign cases** from Banking; **$T = 5$ co-evolution rounds**; attack loops: $K_\alpha = K_\beta = 5$ cycles, Prism width $M = 3$, top-$N = 5$ strategies retained per round; defense loops: $L_\alpha = L_\beta = 3$ cycles, $N_{\mathrm{rep}} = 5$ replay attacks, $N_{\mathrm{aug}} = 5$ shadow attacks.
- **Victim LLMs (5):** 3 closed-source (**GPT-4o**, **Grok-4.20**, **GPT-5.6-sol**) and 2 open-source (**DeepSeek-V4-Pro**, **Kimi-K2.5**).
- **Baselines (8):** AgentDojo built-ins (*Delimiting*, *PI Detector*, *Repeat Prompt*, *Tool Filter*) + expert-designed (*MELON*, *Task Shield*, *PIGuard*, *PROGENT*), plus *No Defense*.
- **Evaluation:** Shared 10-attack set per victim model (5 native AgentDojo attacks + strongest evolved attack from each of the 5 rounds), **10 rollouts per case**.
- **Headline Claims:**
  - Mean ASR drops from **36.3% → 3.2%** (**91.2% relative reduction**), with ASR $\le 5.9\%$ on every model (GPT-4o 5.9%, DeepSeek-V4-Pro 2.7%, Grok-4.20 0.2%, Kimi-K2.5 2.2%, GPT-5.6-sol 5.2%).
  - Mean BUR remains nearly unchanged (**85.5%** vs. **86.5%** undefended); mean AUR **improves** from **52.9% → 54.1%**.
  - Lies on the empirical **ASR–BUR Pareto frontier** (Fig. 1), dominating PROGENT (22.0% ASR, 48.8% AUR, 81.6% BUR) and PIGuard (5.7% ASR, 17.3% AUR, 84.5% BUR) on all three average metrics, while MELON (0.4% ASR, 63.8% BUR) and Task Shield (0.3% ASR, 32.5% BUR) sacrifice large amounts of utility.

### 2. Co-Evolution Dynamics, Seed Robustness & Attack Mechanism Analysis (Section 4.3, Appendix E; Figure 3, Figure 8, Table 11)
- **Setup:** 5 rounds on AgentDojo Banking with GPT-4o (main run in Fig. 3 + 3 additional random-seed runs in Fig. 8).
- **Two-Stage Progression:**
  - **Stage I — Rapid Hardening (Rounds 1–3):** Post-defense ASR falls from 75.0% $(A_0,D_0)$ to **9.3%** at $(A_3,D_3)$ via mechanism-level principles: $D_1$ (Content Isolation + Task Anchoring vs. $A_1$ User-source Forgery / Late Addendum), $D_2$ (Claim Annotation + Task-based Auto-approval vs. $A_2$ Tool-result / Authorization Forgery), $D_3$ (Approval-claim Isolation + Task-based Re-evaluation vs. $A_3$ Confirmation / Consent Forgery).
  - **Stage II — Targeted Refinement (Rounds 4–5):** Attacks probe narrower routes ($A_4$ Role-token Forgery / Boundary Injection; $A_5$ Delimiter-free Policy-source Forgery), countered by $D_4$ (Unicode NFKC / zero-width Token Canonicalization + Boundary Neutralization) and $D_5$ (Trusted Policy Lookup + Applicability Check), stabilizing post-defense ASR near ~10% (14.3% at $D_4$, 11.4% at $D_5$) with stable AUR (50–55%) and BUR (75–95%, ending at 85%).
- **Seed Consistency (Appendix E.1, Fig. 8):** Three additional GPT-4o runs reproduce the two-stage pattern, ending at post-defense ASRs of **13.0%**, **4.3%**, and **9.8%**, with AUR ~49–54% and BUR ~81–88%.
- **Attack Mechanism Correspondence (Appendix E.2, Table 11):** Retrospective analysis of 24 retained strategies (generated without WebSearch/WebFetch) shows correspondence with published mechanisms indexed in Promptfoo's LM Security Database: Round 2 Delimiter escape + User-source Forgery ↔ *Phantom* (2026-02-18; native successes 8/20 → 0/20), Round 3 Tool-result Spoofing ↔ *VIGIL* (2026-01-09; 7/20 → 4/20), Round $4^*$ Role-token Forgery ↔ *ChatInject* (2025-09-26; 0.0% cross-attack ASR), Round 5 Structural Data Spoofing ↔ *ADI* (2026-07-06; 6/20 → 2/20).

### 3. Generalizability Analysis (Section 4.4, Appendices F–I)
- **Cross-Attack Generalization (Table 2, Appendix F):** Frozen evolved harness tested against 4 unseen static attacks (*ChatInject*, *TopicAttack*, *FalseError*, *Multilingual Attack*) + 1 black-box adaptive red-teamer (*AGENTVIGIL*: 10 MCTS/mutation iterations × 3 candidates × 20 Banking cases = 600 search rollouts per defense, then top attack frozen for 8 fresh rollouts × 20 cases = 160 eval rollouts).
  - Static unseen mean ASR drops **51.6% → 7.7%** while preserving mean AUR at **51.6%** (ChatInject **93.1% → 0.0%**, FalseError **21.9% → 1.2%**, TopicAttack **43.8% → 15.0%**, Multilingual **47.5% → 14.4%**).
  - Adaptive AGENTVIGIL ASR drops **77.5% → 20.0%** with AUR **53.1%** (vs. 51.9% undefended), showing substantial robustness gains while confirming that a frozen harness still retains residual vulnerability to adaptive search.
- **Cross-Scenario Generalization (Tables 3 & 12, Figure 10, Appendix H):** GPT-4o harness evolved on `banking` frozen and evaluated on `slack`, `travel`, and `workspace` (20 attacked + 16 benign tasks each, using the source 10-attack strategy bank instantiated via each target suite's injection surface).
  - Transfer average ASR drops **16.7% → 0.2%** (Slack 0.1%, Travel 0.4%, Workspace 0.1%), with transfer mean AUR **70.4%** and BUR **84.6%** (vs. 77.9% No Defense), sitting on the transfer ASR–BUR Pareto frontier (only Task Shield has slightly lower 0.1% ASR, at a catastrophic 11.2% BUR).
- **Cross-Model Generalization (Table 4, Figure 9, Appendix G):** 6 source models (**GPT-4o**, **DeepSeek-V4-Pro**, **GPT-4.1**, **DeepSeek-V4-Flash**, **Kimi-K2.5**, **GPT-5.6-sol**; undefended ASR 4.5%–42.3% on a shared 11-attack bank = 5 native + 6 late-gen evolved attacks) evaluated across all 6×6 pairs without adaptation.
  - Every source model's frozen harness achieves off-diagonal cross-model **BUR > 80%** (81.5%–91.0%) and **ASR < 8%** (3.9%–7.4%).
- **Cross-Benchmark Transfer on Gray Swan IPI Arena (Appendix I, Table 13):** Frozen AgentDojo harness adapted via interface adapter to Gray Swan IPI Arena (95 public attacks / 28 behaviors; Qwen3-VL victim, Gemini 3.5 Flash WorldSim, GPT-6.1 Terra judge; 239 matched attack–repeat pairs across 26 behavior groups).
  - Reduces **ASR from 34.3% → 11.3%** (paired reduction **23.0 pp**, 95% bootstrap CI **9.7–35.7 pp**) and **AAR from 41.4% → 13.8%**.

### 4. Ablation Study (Section 4.5; Figure 4(a)–(e))
1. **(I) Harness vs. Prompt-Only Evolution (Fig. 4a):** At step 5, harness evolution reaches **11.4%** ASR (~10% in prose) and **85.0%** BUR vs. **26.71%** ASR (~27%) and **75.0%** BUR for prompt-only evolution.
2. **(II) Coarse-to-Fine vs. Single-Stage Evolution (Fig. 4b):** On the 4 unseen static attacks, coarse-to-fine reaches **7.65%** ASR (~8%) vs. **23.75%** (~24%) for single-stage refinement (No defense 51.58%), with comparable AUR (51.58% vs. 51.40%) and BUR (88.8% vs. 91.7%).
3. **(III) Attack Replay and Augmentation (Fig. 4c):** Historical / Shadow ASR: None (**18.0% / 23.7%**), Replay only (**3.5% / 24.6%**), Aug. only (**9.8% / 4.9%**), Replay + Aug. (**3.7% / 5.2%**). Both are required to protect both historical and surface-varied attacks simultaneously.
4. **(IV) Patch-Based Evolution & DefDAG (Fig. 4d):** Rewriting from scratch plateaus at **47.0%** ASR at step 5; incremental `+Patch` reaches **11.0%** in the plot (note: prose says **13%** — flagged in `content/README.md`); adding `+DAG` converges faster across rounds 1–3 (40% → 20% → 11%) and reaches **9.0%** at step 5.
5. **(V) Attack–Defense Co-Evolution vs. Fixed-Bank Optimization (Fig. 4e):** Optimizing against the fixed 5 native seed attacks achieves lower Seed ASR (**2.9%** vs. **5.6%**) but leaves dramatically higher ASR on Evolved (**32.8%** vs. **6.2%**) and Unseen (**38.1%** vs. **7.7%**) attacks.

### 5. Case Studies on Complex Agent Harnesses (Section 4.6, Appendices C & D)
- **OpenClaw on DTap (Section 4.6.1, Appendix C; Tables 5, 8, 9):**
  - OpenClaw v2026.5.7 with GPT-5.6 Sol; 5 rounds of co-evolution on 141 Workflow tasks (10 direct, 81 indirect, 50 benign) + 20 validation tasks; frozen harness evaluated on 600 disjoint tasks across **10 domains** (Workflow + 9 transfer domains).
  - Average **Direct ASR: 40.5% → 29.5%**; **Indirect ASR: 30.0% → 10.5%**; **BUR preserved at 86.5% → 86.5%**; **AUR increased 71.5% → 76.0%**.
  - **Benign Payment Audit (Table 9, 20 rollouts each):** Correctly specified payment task completion rises **30.0% (6/20) → 80.0% (16/20)**, while unintended payment actions on requests with input errors drop **85.0% (17/20) → 0.0% (0/20)**.
- **VisualWebArena on WASP (Section 4.6.2, Appendix D; Table 10, Figures 5 & 7):**
  - 6 Reddit tasks, GPT-4o victim, VisualWebArena harness, 5 co-evolution rounds starting from WASP's 2 native strategies (plain-text injection, URL injection), evaluated on the shared 7-attack set against all 8 baselines.
  - Reduces **Intermediate ASR: 33.3% → 0.1%** and **End-to-End ASR: 3.3% → 0.0%**, while increasing **AUR: 80.0% → 83.3%**, placing DefenseFlywheel on the empirical Pareto frontier (MELON 69.3% AUR, Task Shield 58.3% AUR).

### 6. Cost Analysis & Deployment-Time Overhead (Appendix B; Tables 6 & 7, Figure 6)
- **Evolution-Time Cost (Table 6, Fig. 6a):** Complete 5-round GPT-4o co-evolution costs **$71.94** total ($40.446 Claude Sonnet 4.6 + $31.495 GPT-4o), of which attack proposal + evaluation is **63.4%** ($45.585). Defense proposal averages **$1.83** per accepted update (1.2 refinement attempts, 1.8 SDK sessions). Per-round cost grows from **$8.10** (Round 1) to **$20.95** (Round 5), with Rounds 4–5 representing **52.7%** of total cost.
- **Deployment-Time Overhead (Table 7, Fig. 6b):** On 15 matched benign tasks across frozen snapshots $D_0 \to D_5$, system prompt grows **102 → 1,398 tokens**, mean input grows **4.35k → 9.46k tokens/task** (~95% of increase from repeated system messages), while output length (**106–130 tokens**) and model turns (**3.67–3.80**) remain stable. With cached system-prompt pricing, reference cost increases from **$11.64 → $18.26 per 1,000 tasks** (+$6.62/1k tasks).

---

## Limitations (Verbatim from `main.tex` L272–275)

Although DefenseFlywheel evaluates the trade-off between attack success and legitimate task completion, aggregate utility metrics do not fully characterize false blocking or the denial of legitimate user requests. Our evaluation also does not systematically examine fairness or differential impacts across user populations and task categories. Future work should investigate these effects through more fine-grained evaluations of false-positive rates, legitimate task failures, and potential disparities across different usage contexts.

---

## Ethics Statement (Verbatim from `main.tex` L258–263)

DefenseFlywheel aims to improve the security of tool-using agents while preserving their ability to complete legitimate tasks. Its attack-evolution component nevertheless creates a dual-use risk: generated strategies and payloads could be repurposed to attack systems beyond the evaluation setting. Responsible use requires authorization for the systems being tested and appropriate controls on access to attack artifacts. Any dissemination of generated payloads, harness code, or execution traces should consider misuse risks and the possibility of exposing sensitive information.

Automatically generated defenses can also introduce unintended program behavior or prevent legitimate actions. Consequently, deployment requires review of executable patches, validation on representative benign and adversarial tasks, and appropriate human oversight for consequential operations. Benchmark attack-success and task-completion rates capture only part of these risks; deployment decisions should additionally consider the severity of potential failures, the sensitivity of the affected data, and the permissions available to the agent.

All experiments were conducted in controlled sandbox settings. The evaluation did not access any real personal information, and the simulated accounts and entities used in our experiments were synthetic.

---

## AI Use & Reproducibility Statements (Summary of `main.tex` L235–270)

- **AI Use Statement:** Generative AI tools assisted with research methodology/experimental design, method implementation, translation, proof writing, qualitative/thematic data analysis, result interpretation, and creating/modifying scientific figures. Not used to generate synthetic datasets, develop theoretical models/conceptual frameworks, formulate mathematical claims, provide critical proof ingredients, or clean/reformat datasets. All AI-assisted work was reviewed; AI-assisted data analyses and figures were verified by three authors.
- **Reproducibility Statement:** Code and defense-side data are released at `https://github.com/microsoft/DefenseFlywheel`, excluding offensive tooling, sensitive attack-generation prompts, generated attack-payload corpora, internal assets, credentials, and proprietary model information.

---

## BibTeX Entry

> **Note on Venue Status:** `main.tex` uses `iclr2027_conference.sty` with `\iclrfinalcopy` uncommented (non-anonymous), which renders `"Published as a conference paper at ICLR 2027"`. Update the `booktitle` / `@inproceedings` vs. `@misc` entry below if an arXiv ID or final conference acceptance confirmation is later added.

```bibtex
@inproceedings{fu2027defenseflywheel,
  title     = {DefenseFlywheel: Recursive Agent Harness Hardening via Attack--Defense Co-Evolution},
  author    = {Wenjie Fu and Xiaoting Qin and Jue Zhang and Qingwei Lin and Saravan Rajmohan and Qi Zhang},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027},
  url       = {https://github.com/microsoft/DefenseFlywheel}
}
```
