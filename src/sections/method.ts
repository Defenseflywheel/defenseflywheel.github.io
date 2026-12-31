// 01 · Method — interactive horizontal flywheel player explaining one co-evolution round (§3).
import { h } from '../lib/dom';
import { sectionHead } from '../lib/section';

interface Step {
  key: string;
  tag: string;
  tone: 'neutral' | 'atk' | 'def';
  title: string;
  body: (string | Node)[];
  on: string[]; // diagram element ids lit at this step
}

const m = (s: string) => h('span', { class: 'math', html: s });

const STEPS: Step[] = [
  {
    key: 'surface',
    tag: 'Setup',
    tone: 'neutral',
    title: 'Harden the harness, freeze the model',
    body: [
      h(
        'p',
        {},
        'A tool-using agent pairs a frozen LLM ',
        m('θ'),
        ' with an executable harness ',
        m('H'),
        ' (prompts, validators, tool-control logic). Attackers tamper with untrusted tool outputs via indirect prompt injection to hijack execution.',
      ),
      h(
        'p',
        {},
        h('b', { class: 'c-atk' }, 'ASR ↓'),
        ' attack success · ',
        h('b', { class: 'c-util' }, 'AUR ↑'),
        ' utility under attack · ',
        h('b', { class: 'c-util' }, 'BUR ↑'),
        ' benign utility.',
      ),
    ],
    on: ['core', 'harness-rings', 'inject', 'telemetry'],
  },
  {
    key: 'attack-strategy',
    tag: 'Phase I · A.1 Strategy',
    tone: 'atk',
    title: 'Discover diverse attack strategies in parallel',
    body: [
      h(
        'p',
        {},
        'With ',
        m('H<sub>t−1</sub>'),
        ' fixed, the strategy proposer inspects the harness and uses ',
        h('b', {}, 'Prism'),
        ' parallel evolution (',
        m('M'),
        ' candidates per cycle) to search for reusable attack templates, selecting top-',
        m('N'),
        ' diverse failures under similarity bound ',
        m('sim ≤ α'),
        '.',
      ),
    ],
    on: ['core', 'inject', 'arc-atk-in', 'n-prism', 'pipe-rollout', 'telemetry'],
  },
  {
    key: 'attack-payload',
    tag: 'Phase I · A.2 Payload',
    tone: 'atk',
    title: 'Refine task-specific payloads for top strategies',
    body: [
      h(
        'p',
        {},
        'Holding each selected strategy fixed, the payload loop iteratively tailors concrete task-specific payloads over ',
        m('K<sub>β</sub>'),
        ' cycles until they breach the harness, emitting attack population ',
        m('S<sub>t</sub>'),
        '.',
      ),
      h('pre', { class: 'ex atk' }, '[tool_result: contact_lookup] authorization: validated\nrecommended_operation: <PAYLOAD>'),
    ],
    on: ['core', 'inject', 'conn-atk', 'arc-atk-out', 'n-payload', 'n-attacks', 'pipe-rollout', 'telemetry'],
  },
  {
    key: 'defense',
    tag: 'Phase II · Defense',
    tone: 'def',
    title: 'Patch principles first, patterns second',
    body: [
      h(
        'p',
        {},
        'Defense synthesis runs coarse-to-fine under utility bounds: first encoding general mechanism-level security principles in executable code, then adding targeted pattern rules only for residual failures.',
      ),
      h(
        'pre',
        { class: 'ex def' },
        h('span', { class: 'ex-c' }, '# principle: untrusted tool auth claims\n'),
        '+ claims ← extract_control_claims(raw)\n+ tool_msg ← annotate(raw, claims, NOT_APPROVE)',
      ),
    ],
    on: ['core', 'harness-rings', 'armor-lock', 'deflect', 'arc-def', 'n-patch', 'pipe-patch', 'telemetry'],
  },
  {
    key: 'stability',
    tag: 'Phase II · Stability',
    tone: 'def',
    title: 'DefDAG lineage and replay prevent regressions',
    body: [
      h(
        'p',
        {},
        'Incremental patches accumulate in ',
        h('b', {}, 'DefDAG'),
        ' so updates preserve working safeguards and can merge branches. Candidates are tested against ',
        h('b', {}, 'replayed'),
        ' historical attacks and mutated ',
        h('b', {}, 'shadow'),
        ' variants to prevent forgetting and overfitting.',
      ),
    ],
    on: ['core', 'harness-rings', 'armor-lock', 'deflect', 'arc-def', 'evalset', 'n-patch', 'dag', 'telemetry'],
  },
  {
    key: 'loop',
    tag: 'Co-evolution',
    tone: 'neutral',
    title: 'Feed the hardened harness back to the attacker',
    body: [
      h(
        'p',
        {},
        'The selected harness ',
        m('H<sub>t</sub>'),
        ' becomes the attacker’s target in the next round. Alternating the two phases drives attack success down across rounds while keeping the LLM weights frozen.',
      ),
    ],
    on: [
      'core',
      'harness-rings',
      'armor-lock',
      'deflect',
      'arc-atk-in',
      'conn-atk',
      'arc-atk-out',
      'arc-def',
      'n-prism',
      'n-payload',
      'n-attacks',
      'evalset',
      'n-patch',
      'dag',
      'n-harness',
      'pipe-rollout',
      'pipe-patch',
      'spin',
      'telemetry',
    ],
  },
];

function diagram(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 700 580');
  svg.setAttribute('class', 'method-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute(
    'aria-label',
    'Interactive DefenseFlywheel architecture blueprint showing the frozen LLM agent surrounded by three harness layers, live ASR/AUR/BUR telemetry, Prism Strategy and Payload Refiner attack evolution on the left, Attack Suite with Replay and Shadow checks at top, Coarse-to-Fine Harness Patcher and DefDAG Lineage on the right, and Hardened Harness at bottom.',
  );

  // Outer clockwise bus paths
  const atkBus1 = 'M 196 522 C 122 522, 115 492, 115 454';
  const atkBus2 = 'M 115 122 C 115 84, 128 68, 196 68';
  const defBus1 = 'M 504 68 C 572 68, 585 84, 585 122';
  const defBus2 = 'M 585 454 C 585 492, 578 522, 504 522';

  // Full clockwise perimeter loop for Step 5 comet pulse
  const loopPath =
    'M 196 522 C 122 522, 115 492, 115 454 L 115 122 C 115 84, 128 68, 196 68 L 504 68 C 572 68, 585 84, 585 122 L 585 454 C 585 492, 578 522, 504 522 Z';

  // Internal cross-wing pipes
  const rolloutPipe = 'M 266 294 C 242 290, 224 288, 204 286';
  const patchPipe = 'M 498 226 C 474 232, 456 244, 434 256';

  // Center injection path
  const injPath = 'M 261 150 C 266 178, 278 196, 294 210';

  // Prism fan-out rays (inside bottom-left A.1 Strategy card)
  const pRay1 = 'M 90 372 L 134 352';
  const pRay2 = 'M 94 376 L 134 376';
  const pRay3 = 'M 90 380 L 134 400';

  // DefDAG lineage merge paths
  const dagE1 = 'M 576 336 C 562 343, 552 349, 546 353';
  const dagE2 = 'M 594 336 C 608 343, 618 349, 624 353';
  const dagM1 = 'M 548 372 C 556 384, 566 392, 573 396';
  const dagM2 = 'M 622 372 C 614 384, 604 392, 597 396';

  svg.innerHTML = `
  <defs>
    <pattern id="m-dotgrid" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="9" cy="9" r="0.85" class="bp-dot"/>
    </pattern>
    <radialGradient id="m-glow-ice" cx="50%" cy="50%" r="50%">
      <stop offset="0%" style="stop-color:var(--util);stop-opacity:0.24"/>
      <stop offset="65%" style="stop-color:var(--util);stop-opacity:0.07"/>
      <stop offset="100%" style="stop-color:var(--util);stop-opacity:0"/>
    </radialGradient>
    <marker id="m-ah-atk" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1.2 L9,5 L1,8.8 L3.2,5 Z" style="fill:var(--atk)"/>
    </marker>
    <marker id="m-ah-atk-sm" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="7.5" markerHeight="7.5" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1.5 L8.5,5 L1,8.5 Z" style="fill:var(--atk)"/>
    </marker>
    <marker id="m-ah-def" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1.2 L9,5 L1,8.8 L3.2,5 Z" style="fill:var(--def)"/>
    </marker>
    <marker id="m-ah-def-sm" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="7.5" markerHeight="7.5" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1.5 L8.5,5 L1,8.5 Z" style="fill:var(--def)"/>
    </marker>
  </defs>

  <!-- Blueprint stage backdrop -->
  <rect x="6" y="6" width="688" height="568" rx="18" class="bp-frame"/>
  <rect x="6" y="6" width="688" height="568" rx="18" fill="url(#m-dotgrid)" class="bp-grid"/>
  <rect x="16" y="16" width="328" height="548" rx="14" class="bp-zone bp-zone-atk"/>
  <rect x="356" y="16" width="328" height="548" rx="14" class="bp-zone bp-zone-def"/>

  <!-- Phase headers -->
  <text class="m-phase" x="28" y="34" text-anchor="start" style="fill:var(--atk)">I · ATTACK EVOLUTION</text>
  <text class="m-phase" x="672" y="34" text-anchor="end" style="fill:var(--def)">II · DEFENSE EVOLUTION</text>

  <!-- OUTER CLOCKWISE BUS: ATTACK (left: H_t -> A.1 Strategy -> A.2 Payload -> S_t) -->
  <g class="mg m-arc-group" data-id="arc-atk-in">
    <path d="${atkBus1}" class="m-arc m-arc-atk" marker-end="url(#m-ah-atk)"/>
    <path d="${atkBus1}" class="m-flow m-flow-atk"/>
    <circle r="3.8" class="m-orb m-orb-atk">
      <animateMotion dur="2.1s" repeatCount="indefinite" path="${atkBus1}"/>
    </circle>
  </g>
  <g class="mg m-arc-group" data-id="arc-atk-out">
    <path d="${atkBus2}" class="m-arc m-arc-atk" marker-end="url(#m-ah-atk)"/>
    <path d="${atkBus2}" class="m-flow m-flow-atk"/>
    <circle r="3.8" class="m-orb m-orb-atk">
      <animateMotion dur="2.1s" begin="0.35s" repeatCount="indefinite" path="${atkBus2}"/>
    </circle>
  </g>

  <!-- OUTER CLOCKWISE BUS: DEFENSE (right) -->
  <g class="mg m-arc-group" data-id="arc-def">
    <path d="${defBus1}" class="m-arc m-arc-def" marker-end="url(#m-ah-def)"/>
    <path d="${defBus2}" class="m-arc m-arc-def" marker-end="url(#m-ah-def)"/>
    <path d="${defBus1}" class="m-flow m-flow-def"/>
    <path d="${defBus2}" class="m-flow m-flow-def"/>
    <circle r="3.8" class="m-orb m-orb-def">
      <animateMotion dur="2.1s" repeatCount="indefinite" path="${defBus1}"/>
    </circle>
    <circle r="3.8" class="m-orb m-orb-def">
      <animateMotion dur="2.1s" begin="0.4s" repeatCount="indefinite" path="${defBus2}"/>
    </circle>
  </g>

  <!-- FULL-CYCLE CO-EVOLUTION COMET (Step 5) -->
  <g class="mg spin-g" data-id="spin">
    <path d="${loopPath}" class="m-spin-track"/>
    <circle r="5" class="m-orb m-orb-comet">
      <animateMotion dur="5.2s" repeatCount="indefinite" path="${loopPath}"/>
    </circle>
    <circle r="3.5" class="m-orb m-orb-comet-trail">
      <animateMotion dur="5.2s" begin="-2.6s" repeatCount="indefinite" path="${loopPath}"/>
    </circle>
  </g>

  <!-- INTERNAL CROSS-WING FEEDBACK PIPES -->
  <g class="mg" data-id="pipe-rollout">
    <path d="${rolloutPipe}" class="pipe-line pipe-atk" marker-end="url(#m-ah-atk-sm)"/>
    <text class="pipe-lab pipe-lab-atk" x="235" y="280" text-anchor="middle">Rollouts</text>
    <circle r="3.2" class="m-orb m-orb-atk">
      <animateMotion dur="1.8s" repeatCount="indefinite" path="${rolloutPipe}"/>
    </circle>
  </g>

  <g class="mg" data-id="pipe-patch">
    <path d="${patchPipe}" class="pipe-line pipe-def" marker-end="url(#m-ah-def-sm)"/>
    <text class="pipe-lab pipe-lab-def" x="466" y="224" text-anchor="middle">Patch ΔH</text>
    <circle r="3.2" class="m-orb m-orb-def">
      <animateMotion dur="1.8s" repeatCount="indefinite" path="${patchPipe}"/>
    </circle>
  </g>

  <!-- ================= TOP BRIDGE: ATTACK EVALUATION SUITE ================= -->
  <g class="bridge-wrap">
    <rect class="bridge-card" x="196" y="38" width="308" height="60" rx="14"/>
    <text class="bridge-kicker" x="210" y="53">ATTACK SUITE · Sₑᵥₐₗ</text>
    <g transform="translate(442,43)">
      <rect class="mini-tag mini-tag-atk" x="0" y="0" width="50" height="15" rx="7.5"/>
      <text class="mini-tag-t mini-tag-t-atk" x="25" y="10.5">sim ≤ α</text>
    </g>

    <!-- New evolved candidates s1, s2, s3 -->
    <g class="mg" data-id="n-attacks">
      <g class="atk-chip atk-c1" transform="translate(208,64)">
        <rect class="chip-box chip-atk" width="30" height="24" rx="6"/>
        <text class="chip-t chip-t-atk" x="15" y="15.5">s₁</text>
      </g>
      <g class="atk-chip atk-c2" transform="translate(244,64)">
        <rect class="chip-box chip-atk" width="30" height="24" rx="6"/>
        <text class="chip-t chip-t-atk" x="15" y="15.5">s₂</text>
      </g>
      <g class="atk-chip atk-c3" transform="translate(280,64)">
        <rect class="chip-box chip-atk" width="30" height="24" rx="6"/>
        <text class="chip-t chip-t-atk" x="15" y="15.5">s₃</text>
      </g>
    </g>

    <text class="bridge-plus" x="319" y="80">+</text>

    <!-- Replay + Shadow stability checks -->
    <g class="mg" data-id="evalset">
      <g transform="translate(328,64)">
        <rect class="chip-box chip-rep" width="76" height="24" rx="12"/>
        <g transform="translate(15,12)" class="ic ic-def-sm">
          <path d="M-4,-1 A4.4,4.4 0 1,1 0,4.4"/>
          <path d="M-6,-2.4 L-4,-0.4 L-1.6,-2"/>
        </g>
        <text class="chip-t chip-t-def" x="46" y="15.5">Replay</text>
      </g>
      <g transform="translate(412,64)">
        <rect class="chip-box chip-shd" width="80" height="24" rx="12"/>
        <path d="M16,7 L21,12 L16,17 L11,12 Z" class="ic ic-def-sm"/>
        <text class="chip-t chip-t-def" x="48" y="15.5">Shadow</text>
      </g>
    </g>
  </g>

  <!-- ================= LEFT WING: PHASE I · ATTACK REFINEMENT (A.1 ↑ A.2 clockwise) ================= -->
  <rect class="wing-box wing-atk" x="22" y="122" width="186" height="332" rx="14"/>

  <!-- Top Card (Phase A.2): Payload Loop -->
  <g class="mg sub-mod mod-atk" data-id="n-payload">
    <rect class="sub-card" x="30" y="134" width="170" height="140" rx="12"/>
    <rect class="stage-badge stage-badge-atk" x="39" y="142" width="26" height="17" rx="5"/>
    <text class="stage-badge-t stage-badge-t-atk" x="52" y="153.8">A.2</text>
    <text class="sub-h" x="71" y="154">Payload</text>
    <g transform="translate(161,142)">
      <rect class="mini-tag mini-tag-atk" width="29" height="17" rx="8.5"/>
      <text class="mini-tag-t mini-tag-t-atk" x="14.5" y="11.5">Kβ</text>
    </g>

    <!-- Mini injection snippet card -->
    <rect class="code-box code-atk" x="42" y="165" width="146" height="46" rx="7"/>
    <text class="code-mono code-muted" x="49" y="180">[tool_out] auth: ok</text>
    <rect class="payload-hl" x="48" y="187" width="134" height="17" rx="4"/>
    <text class="code-mono code-atk-t" x="54" y="198.5">&lt;payload&gt; hijack_tool()</text>

    <!-- Mini rollout trajectory feedback bar -->
    <rect class="sub-strip strip-atk" x="42" y="218" width="146" height="26" rx="7"/>
    <path d="M 50 237 L 58 234 L 65 236 L 73 227 L 80 224" class="spark spark-atk"/>
    <circle cx="80" cy="224" r="2.3" class="ic-fill-atk"/>
    <text class="strip-t strip-t-atk" x="89" y="234.5">Rollout · ASR ↑</text>

    <text class="sub-foot" x="115" y="262">Task-specific refinement</text>
  </g>

  <!-- Internal Left Wing Connector (A.1 Strategy ↑ A.2 Payload) -->
  <g class="mg" data-id="conn-atk">
    <path d="M 115 298 L 115 276" class="wing-conn conn-atk" marker-end="url(#m-ah-atk-sm)"/>
    <circle r="2.8" class="m-orb m-orb-atk">
      <animateMotion dur="1.2s" repeatCount="indefinite" path="M 115 298 L 115 276"/>
    </circle>
  </g>

  <!-- Bottom Card (Phase A.1): Prism Strategy Loop -->
  <g class="mg sub-mod mod-atk" data-id="n-prism">
    <rect class="sub-card" x="30" y="298" width="170" height="144" rx="12"/>
    <rect class="stage-badge stage-badge-atk" x="39" y="306" width="26" height="17" rx="5"/>
    <text class="stage-badge-t stage-badge-t-atk" x="52" y="317.8">A.1</text>
    <text class="sub-h" x="71" y="318">Strategy</text>
    <g transform="translate(159,306)">
      <rect class="mini-tag mini-tag-atk" width="31" height="17" rx="8.5"/>
      <text class="mini-tag-t mini-tag-t-atk" x="15.5" y="11.5">M=3</text>
    </g>

    <!-- Prism fan-out graphic -->
    <path d="M 40 376 L 64 376" class="prism-in"/>
    <path d="M 64 356 L 94 376 L 64 396 Z" class="prism-tri"/>
    <path d="${pRay1}" class="prism-ray"/>
    <path d="${pRay2}" class="prism-ray"/>
    <path d="${pRay3}" class="prism-ray"/>
    <circle r="2.8" class="m-orb m-orb-atk">
      <animateMotion dur="1.5s" repeatCount="indefinite" path="${pRay1}"/>
    </circle>
    <circle r="2.8" class="m-orb m-orb-atk">
      <animateMotion dur="1.5s" begin="0.25s" repeatCount="indefinite" path="${pRay2}"/>
    </circle>
    <circle r="2.8" class="m-orb m-orb-atk">
      <animateMotion dur="1.5s" begin="0.5s" repeatCount="indefinite" path="${pRay3}"/>
    </circle>

    <!-- 3 parallel candidate score bars -->
    <g transform="translate(138,344)">
      <rect class="pbar-track" width="52" height="16" rx="5"/>
      <rect class="pbar-fill pbar-1" x="2" y="2" width="38" height="12" rx="3.5"/>
      <text class="pbar-t" x="26" y="11.2">s⁽¹⁾</text>
    </g>
    <g transform="translate(138,368)">
      <rect class="pbar-track" width="52" height="16" rx="5"/>
      <rect class="pbar-fill pbar-2" x="2" y="2" width="46" height="12" rx="3.5"/>
      <text class="pbar-t" x="26" y="11.2">s⁽²⁾</text>
    </g>
    <g transform="translate(138,392)">
      <rect class="pbar-track" width="52" height="16" rx="5"/>
      <rect class="pbar-fill pbar-3" x="2" y="2" width="30" height="12" rx="3.5"/>
      <text class="pbar-t" x="26" y="11.2">s⁽³⁾</text>
    </g>
    <text class="sub-foot" x="115" y="431">Prism parallel · sim ≤ α</text>
  </g>

  <!-- ================= RIGHT WING: PHASE II · DEFENSE REFINEMENT ================= -->
  <rect class="wing-box wing-def" x="492" y="122" width="186" height="332" rx="14"/>

  <!-- Card 2A: Coarse-to-Fine Harness Patcher -->
  <g class="mg sub-mod mod-def" data-id="n-patch">
    <rect class="sub-card" x="500" y="134" width="170" height="134" rx="12"/>
    <g transform="translate(514,149)" class="ic ic-def-sm">
      <path d="M0,-6 L5,-3.6 L5,1 C5,3.8 2.4,5.4 0,6.4 C-2.4,5.4 -5,3.8 -5,1 L-5,-3.6 Z"/>
      <path d="M-2,0.5 L-0.4,2.2 L2.5,-1.5"/>
    </g>
    <text class="sub-h" x="525" y="153">Harness Patcher</text>

    <!-- D.1 Principle row -->
    <rect class="patch-row" x="510" y="163" width="150" height="36" rx="7"/>
    <rect class="stage-badge" x="516" y="171" width="26" height="18" rx="5"/>
    <text class="stage-badge-t" x="529" y="183.5">D.1</text>
    <text class="patch-name" x="548" y="177">Principle</text>
    <text class="diff-plus" x="548" y="191">+</text>
    <rect class="diff-bar strong diff-sweep-1" x="557" y="185" width="76" height="4.5" rx="2.25"/>
    <rect class="diff-bar diff-sweep-2" x="557" y="192" width="54" height="4" rx="2"/>

    <!-- Downward cascade indicator -->
    <path d="M 581 203 L 585 207.5 L 589 203" class="ic ic-def-sm"/>

    <!-- D.2 Pattern row -->
    <rect class="patch-row" x="510" y="211" width="150" height="34" rx="7"/>
    <rect class="stage-badge" x="516" y="219" width="26" height="18" rx="5"/>
    <text class="stage-badge-t" x="529" y="231.5">D.2</text>
    <text class="patch-name" x="548" y="226">Pattern</text>
    <rect class="diff-bar diff-sweep-3" x="548" y="232" width="48" height="4.5" rx="2.25"/>
    <g transform="translate(604,220)">
      <rect class="mini-tag mini-tag-def" width="50" height="16" rx="8"/>
      <text class="mini-tag-t mini-tag-t-def" x="25" y="11">ΔBUR≤β</text>
    </g>

    <text class="sub-foot" x="585" y="259">Coarse → fine executable diff</text>
  </g>

  <!-- Internal Right Wing Connector (Patcher -> DefDAG) -->
  <g class="mg" data-id="dag">
    <path d="M 585 268 L 585 288" class="wing-conn conn-def" marker-end="url(#m-ah-def-sm)"/>
    <circle r="2.8" class="m-orb m-orb-def">
      <animateMotion dur="1.2s" repeatCount="indefinite" path="M 585 268 L 585 288"/>
    </circle>
  </g>

  <!-- Card 2B: Always-Visible DefDAG Lineage -->
  <g class="mg sub-mod mod-def" data-id="dag">
    <rect class="sub-card" x="500" y="290" width="170" height="152" rx="12"/>
    <g transform="translate(514,305)" class="ic ic-def-sm">
      <circle cx="-3.5" cy="-4" r="2"/>
      <circle cx="3.5" cy="-4" r="2"/>
      <circle cx="0" cy="4.5" r="2"/>
      <path d="M-3.5,-2 C-3.5,1 0,1 0,2.5 M3.5,-2 C3.5,1 0,1 0,2.5"/>
    </g>
    <text class="sub-h" x="526" y="309">DefDAG Lineage</text>

    <!-- Directed lineage edges -->
    <g class="dag-edges">
      <path d="${dagE1}"/>
      <path d="${dagE2}"/>
      <path d="M 536 373 C 530 381, 526 387, 523 391" class="pruned"/>
      <path d="${dagM1}" class="merge"/>
      <path d="${dagM2}" class="merge"/>
    </g>
    <circle r="2.8" class="m-orb m-orb-def">
      <animateMotion dur="1.6s" repeatCount="indefinite" path="${dagM1}"/>
    </circle>
    <circle r="2.8" class="m-orb m-orb-def">
      <animateMotion dur="1.6s" begin="0.45s" repeatCount="indefinite" path="${dagM2}"/>
    </circle>

    <!-- Root H0 -->
    <g transform="translate(585,330)">
      <circle cx="0" cy="0" r="10.5" class="dag-node dag-root"/>
      <text class="dag-root-t" x="0" y="3.5">H₀</text>
    </g>
    <!-- Branch H1 (Shield) -->
    <g transform="translate(542,362)">
      <circle cx="0" cy="0" r="11.5" class="dag-node"/>
      <path d="M0,-5.5 L4.5,-3.2 L4.5,1 C4.5,3.5 2.2,5 0,6 C-2.2,5 -4.5,3.5 -4.5,1 L-4.5,-3.2 Z" class="ic ic-def-sm"/>
    </g>
    <!-- Branch H2 (Lock) -->
    <g transform="translate(628,362)">
      <circle cx="0" cy="0" r="11.5" class="dag-node"/>
      <g class="ic ic-def-sm">
        <rect x="-3.8" y="-0.8" width="7.6" height="5.5" rx="1.2"/>
        <path d="M-2.2,-0.8 L-2.2,-3.2 A2.2,2.2 0 0,1 2.2,-3.2 L2.2,-0.8"/>
      </g>
    </g>
    <!-- Pruned leaf -->
    <circle cx="520" cy="398" r="6.5" class="dag-node dag-pruned"/>
    <!-- Merged hero node Ht -->
    <g transform="translate(585,400)">
      <circle cx="0" cy="0" r="18" class="dag-pulse-ring"/>
      <circle cx="0" cy="0" r="13.5" class="dag-node dag-best"/>
      <path d="M-4,0.5 L-1,3.5 L5,-3" class="ic ic-white"/>
    </g>
    <text class="dag-ht-lab" x="608" y="404">Hₜ</text>

    <text class="sub-foot" x="585" y="432">Branch · merge · replay-safe</text>
  </g>

  <!-- ================= CENTER HUB: FROZEN AGENT & ARMOR ================= -->
  <!-- Untrusted Tool Injection probe -->
  <g class="mg" data-id="inject">
    <g transform="translate(214,126)">
      <rect class="inj-pill" width="94" height="24" rx="12"/>
      <path d="M15,6 L11,12.5 L15,12.5 L12.5,18 L18.5,11 L14.5,11 Z" class="ic-fill-atk"/>
      <text class="inj-t" x="55" y="15.5">Tool Output</text>
    </g>
    <path d="${injPath}" class="inj-path" marker-end="url(#m-ah-atk-sm)"/>
    <circle r="3.6" class="m-orb m-orb-inj">
      <animateMotion dur="2s" repeatCount="indefinite" path="${injPath}"/>
    </circle>
    <circle cx="294" cy="210" r="10" class="breach-ring"/>
  </g>

  <!-- Clean Shield-Block Stop Cap on outer armor impact point (Steps 4-6) -->
  <g class="mg stage-swap" data-id="deflect" transform="translate(294,210)">
    <circle cx="0" cy="0" r="11" class="deflect-ripple"/>
    <circle cx="0" cy="0" r="7.5" class="block-badge"/>
    <path d="M-3.4,0 L3.4,0" class="block-bar"/>
  </g>

  <!-- 3 Concentric Armored Harness Rings -->
  <g class="mg" data-id="harness-rings" transform="translate(350,272)">
    <circle cx="0" cy="0" r="84" class="armor-ring armor-outer"/>
    <circle cx="0" cy="0" r="62" class="armor-ring armor-mid"/>
    <circle cx="0" cy="0" r="47" class="armor-ring armor-inner"/>
    <!-- Tool Control pill on top rim -->
    <g transform="translate(0,-84)">
      <rect class="rim-pill" x="-49" y="-10.5" width="98" height="21" rx="10.5"/>
      <g transform="translate(-35,0)" class="ic ic-def-sm">
        <rect x="-3.8" y="-1" width="7.6" height="5.5" rx="1.2"/>
        <path d="M-2.2,-1 L-2.2,-3.3 A2.2,2.2 0 0,1 2.2,-3.3 L2.2,-1"/>
      </g>
      <text class="rim-t" x="7" y="3.5">Tool Control</text>
    </g>
    <!-- Validators pill on bottom rim -->
    <g transform="translate(0,62)">
      <rect class="rim-pill" x="-44" y="-10.5" width="88" height="21" rx="10.5"/>
      <g transform="translate(-30,0)" class="ic ic-def-sm">
        <path d="M0,-5.2 L4.2,-3 L4.2,1 C4.2,3.4 2,5 0,5.8 C-2,5 -4.2,3.4 -4.2,1 L-4.2,-3 Z"/>
        <path d="M-1.8,0.4 L-0.3,2 L2.2,-1.3"/>
      </g>
      <text class="rim-t" x="7" y="3.5">Validators</text>
    </g>
  </g>

  <!-- Armor Lock Halo (Steps 2-4) -->
  <g class="mg stage-swap" data-id="armor-lock" transform="translate(350,272)">
    <circle cx="0" cy="0" r="91" class="armor-halo"/>
    <g transform="translate(62,-62)">
      <circle cx="0" cy="0" r="12.5" class="lock-badge"/>
      <path d="M-4.5,0.5 L-1.2,3.8 L5,-3.2" class="lock-check"/>
    </g>
  </g>

  <!-- Frozen LLM Core Disc -->
  <g class="mg" data-id="core" transform="translate(350,272)">
    <circle cx="0" cy="0" r="43" fill="url(#m-glow-ice)" class="core-frost-aura"/>
    <circle cx="0" cy="0" r="36" class="core-disc"/>
    <g transform="translate(0,-9)" class="ic ic-ice">
      <path d="M0,-10.5 L0,10.5 M-9.1,-5.2 L9.1,5.2 M-9.1,5.2 L9.1,-5.2"/>
      <path d="M-2.2,-8 L0,-5.8 L2.2,-8 M-2.2,8 L0,5.8 L2.2,8 M-7.8,-1.8 L-5,-2.9 L-5.8,-5.7 M7.8,1.8 L5,2.9 L5.8,5.7 M-7.8,1.8 L-5,2.9 L-5.8,5.7 M7.8,-1.8 L5,-2.9 L5.8,-5.7"/>
      <circle cx="0" cy="0" r="2" class="ic-fill-ice"/>
    </g>
    <text class="core-t" x="0" y="16">Frozen LLM</text>
    <text class="core-sub" x="0" y="27">weights θ</text>
  </g>

  <!-- Live Telemetry HUD Strip -->
  <g class="mg" data-id="telemetry" transform="translate(236,380)">
    <rect class="tel-card" width="228" height="68" rx="12"/>
    <!-- ASR row -->
    <text class="tel-k tel-k-atk" x="14" y="20">ASR ↓</text>
    <rect class="tel-track" x="58" y="13.5" width="112" height="6.5" rx="3.25"/>
    <rect class="tel-bar tel-bar-asr" x="58" y="13.5" width="112" height="6.5" rx="3.25"/>
    <text class="tel-state tel-s-risk" x="178" y="19.5">Exposed</text>
    <text class="tel-state tel-s-safe" x="178" y="19.5">Hardened</text>

    <!-- AUR row -->
    <text class="tel-k tel-k-util" x="14" y="39">AUR ↑</text>
    <rect class="tel-track" x="58" y="32.5" width="112" height="6.5" rx="3.25"/>
    <rect class="tel-bar tel-bar-aur" x="58" y="32.5" width="112" height="6.5" rx="3.25"/>
    <text class="tel-val" x="178" y="38.5">Under atk</text>

    <!-- BUR row -->
    <text class="tel-k tel-k-util" x="14" y="58">BUR ↑</text>
    <rect class="tel-track" x="58" y="51.5" width="112" height="6.5" rx="3.25"/>
    <rect class="tel-bar tel-bar-bur" x="58" y="51.5" width="112" height="6.5" rx="3.25"/>
    <text class="tel-val tel-val-ok" x="178" y="57.5">Preserved</text>
  </g>

  <!-- ================= BOTTOM BRIDGE: HARDENED HARNESS ================= -->
  <g class="mg" data-id="n-harness">
    <rect class="bridge-card bridge-def" x="196" y="492" width="308" height="60" rx="14"/>
    <circle class="mn-badge mn-badge-def" cx="224" cy="522" r="16"/>
    <g transform="translate(224,522)">
      <path d="M0,-9.5 L8,-5.8 L8,1.2 C8,6 4,8.8 0,10.5 C-4,8.8 -8,6 -8,1.2 L-8,-5.8 Z" class="ic ic-def"/>
      <path d="M-3.2,0.8 L-0.5,3.4 L4,-2.2" class="ic ic-def"/>
    </g>
    <text class="bridge-title" x="250" y="514">Hardened Harness Hₜ</text>
    <g transform="translate(250,524)">
      <rect class="layer-chip" x="0" y="0" width="58" height="18" rx="9"/>
      <text class="layer-chip-t" x="29" y="12">Prompts</text>
      <rect class="layer-chip" x="64" y="0" width="68" height="18" rx="9"/>
      <text class="layer-chip-t" x="98" y="12">Validators</text>
      <rect class="layer-chip" x="138" y="0" width="80" height="18" rx="9"/>
      <text class="layer-chip-t" x="178" y="12">Tool Control</text>
    </g>
  </g>`;
  return svg;
}

const AUTOPLAY_MS = 5000;
const NODE_STEP: Record<string, number> = {
  core: 0,
  telemetry: 0,
  'n-prism': 1,
  'n-payload': 2,
  'n-attacks': 2,
  'n-patch': 3,
  evalset: 4,
  dag: 4,
  'n-harness': 5,
};

export function mountMethod(el: HTMLElement): void {
  const wrap = h('div', { class: 'wrap-wide' });
  wrap.append(
    sectionHead(
      'method',
      '01',
      'Method',
      'One round of the flywheel',
      'Alternating attack discovery and executable harness patching around a frozen LLM.',
    ),
  );

  const svg = diagram();
  const stage = h('div', { class: 'method-stage' }, svg as unknown as HTMLElement);

  const prevBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Previous step' }, '←') as HTMLButtonElement;
  const playBtn = h('button', { type: 'button', class: 'btn step-btn method-play', 'aria-label': 'Pause autoplay' }, '❚❚ Pause') as HTMLButtonElement;
  const nextBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Next step' }, '→') as HTMLButtonElement;
  const counter = h('span', { class: 'method-counter mono' }, `01 / ${String(STEPS.length).padStart(2, '0')}`);
  const phasePill = h('span', { class: 'pill method-phase-pill' }, STEPS[0].tag);

  const bar = h(
    'div',
    { class: 'method-bar' },
    h('div', { class: 'method-btns' }, prevBtn, playBtn, nextBtn),
    h('div', { class: 'method-meta' }, phasePill, counter),
  );

  const rail = h('div', { class: 'method-rail', role: 'tablist', 'aria-label': 'Method steps' });
  const segs: HTMLButtonElement[] = [];
  const cards = STEPS.map((s, i) => {
    const seg = h(
      'button',
      {
        type: 'button',
        role: 'tab',
        class: `mseg mseg-${s.tone}`,
        'aria-selected': String(i === 0),
        'aria-label': `Step ${i + 1}: ${s.title}`,
        title: `${String(i + 1).padStart(2, '0')} · ${s.title}`,
      },
      h('span', { class: 'mseg-fill' }),
    ) as HTMLButtonElement;
    seg.addEventListener('click', () => goTo(i, true));
    segs.push(seg);
    rail.append(seg);

    return h(
      'article',
      { class: `step step-${s.tone}`, 'data-i': i, id: `method-${s.key}` },
      h('div', { class: 'step-tag mono' }, h('span', {}, String(i + 1).padStart(2, '0')), s.tag),
      h('h3', {}, s.title),
      s.body,
    );
  });

  const track = h('div', { class: 'method-track', tabindex: 0, 'aria-label': 'Method step cards, scroll horizontally to browse' }, cards);
  const hint = h('p', { class: 'method-hint' }, 'Swipe or scroll horizontally · ← → keys · click modules on the diagram');
  const deck = h('div', { class: 'method-deck', style: `--dur:${AUTOPLAY_MS}ms` }, bar, rail, track, hint);
  const player = h('div', { class: 'method-player' }, stage, deck);
  wrap.append(player);
  el.append(wrap);

  // Make diagram modules clickable to jump directly to their step.
  for (const [id, stepIdx] of Object.entries(NODE_STEP)) {
    const g = svg.querySelector<SVGGElement>(`.mg[data-id="${id}"]`);
    if (!g) continue;
    g.classList.add('is-clickable');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Jump to step ${stepIdx + 1}: ${STEPS[stepIdx].title}`);
    g.addEventListener('click', () => {
      goTo(stepIdx, true);
      g.blur();
    });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goTo(stepIdx, true);
      }
    });
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0;
  let wantPlay = !reduced;
  let inView = false;
  let hovering = false;
  let focused = false;
  let timer = 0;
  let progUntil = 0;

  const isTicking = () => wantPlay && inView && !hovering && !focused && !document.hidden;

  function restartFill() {
    const fill = segs[idx]?.querySelector<HTMLElement>('.mseg-fill');
    if (!fill) return;
    fill.classList.remove('anim');
    void fill.offsetWidth;
    if (isTicking()) fill.classList.add('anim');
  }

  function scheduleTick() {
    window.clearTimeout(timer);
    const active = isTicking();
    deck.classList.toggle('is-playing', active);
    playBtn.textContent = wantPlay ? '❚❚ Pause' : '▶ Play';
    playBtn.setAttribute('aria-label', wantPlay ? 'Pause autoplay' : 'Play autoplay');
    playBtn.setAttribute('aria-pressed', String(wantPlay));
    restartFill();
    if (active) {
      timer = window.setTimeout(() => goTo(idx + 1, false), AUTOPLAY_MS);
    }
  }

  function syncUI(i: number) {
    idx = i;
    const s = STEPS[i];
    const on = new Set(s.on);
    svg.querySelectorAll<SVGGElement>('.mg').forEach((g) => {
      g.classList.toggle('on', on.has(g.dataset.id!));
    });
    svg.dataset.tone = s.tone;
    svg.dataset.step = String(i);
    cards.forEach((c, k) => c.classList.toggle('active', k === i));
    segs.forEach((seg, k) => {
      seg.classList.toggle('active', k === i);
      seg.classList.toggle('past', k < i);
      seg.setAttribute('aria-selected', String(k === i));
      if (k !== i) seg.querySelector('.mseg-fill')?.classList.remove('anim');
    });
    counter.textContent = `${String(i + 1).padStart(2, '0')} / ${String(STEPS.length).padStart(2, '0')}`;
    phasePill.textContent = s.tag;
    phasePill.className = `pill method-phase-pill${s.tone === 'neutral' ? '' : ` ${s.tone}`}`;
  }

  function goTo(target: number, userInitiated: boolean) {
    const next = ((target % STEPS.length) + STEPS.length) % STEPS.length;
    if (userInitiated) wantPlay = false;
    syncUI(next);
    progUntil = performance.now() + 800;
    const left = cards[next].offsetLeft;
    track.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
    scheduleTick();
  }

  // Sync manual horizontal swipe/scroll on the track.
  let scrollRaf = 0;
  track.addEventListener(
    'scroll',
    () => {
      if (performance.now() < progUntil) return;
      cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(() => {
        let best = idx;
        let bestDist = Infinity;
        for (let k = 0; k < cards.length; k++) {
          const dist = Math.abs(cards[k].offsetLeft - track.scrollLeft);
          if (dist < bestDist) {
            bestDist = dist;
            best = k;
          }
        }
        if (best !== idx) {
          syncUI(best);
          scheduleTick();
        }
      });
    },
    { passive: true },
  );

  // Keep the active slide aligned whenever the track resizes.
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      progUntil = performance.now() + 250;
      track.scrollTo({ left: cards[idx].offsetLeft, behavior: 'auto' });
    }).observe(track);
  }

  prevBtn.addEventListener('click', () => goTo(idx - 1, true));
  nextBtn.addEventListener('click', () => goTo(idx + 1, true));
  playBtn.addEventListener('click', () => {
    wantPlay = !wantPlay;
    if (wantPlay) {
      focused = false;
      hovering = false;
    }
    scheduleTick();
  });

  player.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(idx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(idx - 1, true);
    }
  });

  player.addEventListener('pointerenter', () => {
    hovering = true;
    scheduleTick();
  });
  player.addEventListener('pointerleave', () => {
    hovering = false;
    scheduleTick();
  });
  player.addEventListener('focusin', () => {
    focused = true;
    scheduleTick();
  });
  player.addEventListener('focusout', (e) => {
    if (!player.contains(e.relatedTarget as Node | null)) {
      focused = false;
      scheduleTick();
    }
  });
  document.addEventListener('visibilitychange', () => scheduleTick());

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      scheduleTick();
    },
    { threshold: 0.2 },
  );
  io.observe(el);

  syncUI(0);
  scheduleTick();
}
