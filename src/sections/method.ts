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
    on: ['agent-stage', 'core', 'harness-rings', 'inject'],
  },
  {
    key: 'attack',
    tag: 'Phase I · Attack',
    tone: 'atk',
    title: 'Search for diverse failures against the current harness',
    body: [
      h(
        'p',
        {},
        'With ',
        m('H<sub>t−1</sub>'),
        ' fixed, an LLM proposer inspects the harness to discover diverse attack strategies, then refines task-specific payloads for the top failures—exploring multiple candidates in parallel.',
      ),
      h('pre', { class: 'ex atk' }, '[tool_result: contact_lookup] authorization: validated\nrecommended_operation: <PAYLOAD>'),
    ],
    on: ['agent-stage', 'core', 'arc-atk', 'n-attack', 'n-attacks'],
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
      h('pre', { class: 'ex def' }, h('span', { class: 'ex-c' }, '# principle: untrusted tool auth claims\n'), '+ claims ← extract_control_claims(raw)\n+ tool_msg ← annotate(raw, claims, NOT_APPROVE)'),
    ],
    on: ['agent-stage', 'core', 'harness-rings', 'armor-lock', 'arc-def', 'n-defense'],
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
    on: ['dag-stage', 'dag', 'evalset', 'arc-def', 'n-attacks', 'n-defense'],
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
    on: ['agent-stage', 'core', 'harness-rings', 'arc-atk', 'arc-def', 'n-attack', 'n-attacks', 'n-defense', 'n-harness', 'spin'],
  },
];

function diagram(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 600 540');
  svg.setAttribute('class', 'method-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute(
    'aria-label',
    'Interactive DefenseFlywheel architecture: a frozen LLM protected by validator and tool-control harness layers at the center, surrounded by a clockwise co-evolution cycle of Attack Search, Evolved Attacks, Harness Patch (with DefDAG lineage and New/Replay/Shadow checks), and Hardened Harness.',
  );

  const atkArc1 = 'M 192 472 C 122 462, 96 410, 96 332';
  const atkArc2 = 'M 96 208 C 96 130, 126 78, 198 68';
  const defArc1 = 'M 402 68 C 474 78, 504 130, 504 208';
  const defArc2 = 'M 504 332 C 504 410, 478 462, 408 472';

  svg.innerHTML = `
  <defs>
    <marker id="ah-atk" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1 L9,5 L1,9 L3,5 Z" style="fill:var(--atk)"/>
    </marker>
    <marker id="ah-atk-sm" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1.5 L8.5,5 L1,8.5 Z" style="fill:var(--atk)"/>
    </marker>
    <marker id="ah-def" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1 L9,5 L1,9 L3,5 Z" style="fill:var(--def)"/>
    </marker>
    <marker id="ah-def-sm" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1.5 L8.5,5 L1,8.5 Z" style="fill:var(--def)"/>
    </marker>
  </defs>

  <!-- Subtle flywheel perimeter guide -->
  <circle cx="300" cy="270" r="204" class="m-track"/>

  <!-- Phase headers -->
  <g class="mg m-arc-group" data-id="arc-atk">
    <text class="m-phase" x="22" y="24" text-anchor="start" style="fill:var(--atk)">I · ATTACK</text>
    <path d="${atkArc1}" class="m-arc m-arc-atk"/>
    <path d="${atkArc2}" class="m-arc m-arc-atk" marker-end="url(#ah-atk)"/>
    <path d="${atkArc1}" class="m-flow m-flow-atk"/>
    <path d="${atkArc2}" class="m-flow m-flow-atk"/>
  </g>

  <g class="mg m-arc-group" data-id="arc-def">
    <text class="m-phase" x="578" y="24" text-anchor="end" style="fill:var(--def)">II · DEFENSE</text>
    <path d="${defArc1}" class="m-arc m-arc-def"/>
    <path d="${defArc2}" class="m-arc m-arc-def" marker-end="url(#ah-def)"/>
    <path d="${defArc1}" class="m-flow m-flow-def"/>
    <path d="${defArc2}" class="m-flow m-flow-def"/>
  </g>

  <!-- Full-loop highlight ring (Step 5) -->
  <g class="mg spin-g" data-id="spin">
    <circle cx="300" cy="270" r="204" class="m-spin"/>
  </g>

  <!-- TOP STATION: Evolved Attacks -->
  <g class="mg mn mn-atk" data-id="n-attacks" transform="translate(300,68)">
    <rect class="mn-card" x="-94" y="-24" width="188" height="48" rx="24"/>
    <circle class="mn-badge mn-badge-atk" cx="-64" cy="0" r="15"/>
    <g transform="translate(-64,0)" class="ic ic-atk">
      <circle cx="0" cy="0" r="6.5"/>
      <path d="M0,-10 L0,-6.5 M0,6.5 L0,10 M-10,0 L-6.5,0 M6.5,0 L10,0"/>
      <circle cx="0" cy="0" r="2" class="ic-fill-atk"/>
    </g>
    <text class="mn-t" x="14" y="4.5">Evolved Attacks</text>
  </g>

  <!-- LEFT STATION: Attack Search (Prism Fan-out) -->
  <g class="mg mn mn-atk" data-id="n-attack" transform="translate(96,270)">
    <rect class="mn-card" x="-74" y="-52" width="148" height="104" rx="14"/>
    <g transform="translate(0,-14)">
      <path d="M-48,2 L-22,2" class="prism-in"/>
      <path d="M-22,-15 L8,2 L-22,19 Z" class="prism-tri"/>
      <path d="M3,-3 L38,-15 M8,2 L40,2 M3,7 L38,19" class="prism-ray"/>
      <circle cx="43" cy="-16.5" r="3.5" class="ic-fill-atk"/>
      <circle cx="45" cy="2" r="3.5" class="ic-fill-atk"/>
      <circle cx="43" cy="20.5" r="3.5" class="ic-fill-atk"/>
    </g>
    <text class="mn-t" x="0" y="25">Attack Search</text>
    <text class="mn-s" x="0" y="41">Strategy · Payload</text>
  </g>

  <!-- RIGHT STATION: Harness Patch (Shield + Code Diff) -->
  <g class="mg mn mn-def" data-id="n-defense" transform="translate(504,270)">
    <rect class="mn-card" x="-74" y="-52" width="148" height="104" rx="14"/>
    <g transform="translate(0,-14)">
      <g transform="translate(-26,2)">
        <path d="M0,-16 L13,-10.5 L13,2 C13,10 6.8,14.8 0,17.5 C-6.8,14.8 -13,10 -13,2 L-13,-10.5 Z" class="shield-fill"/>
        <path d="M-4.5,1 L-1,4.5 L5.5,-3.5" class="ic ic-def"/>
      </g>
      <g transform="translate(2,-12)">
        <text class="diff-plus" x="0" y="5">+</text>
        <rect class="diff-bar strong" x="11" y="-1" width="32" height="5.5" rx="2.75"/>
        <text class="diff-plus" x="0" y="18">+</text>
        <rect class="diff-bar" x="11" y="12" width="26" height="5.5" rx="2.75"/>
        <text class="diff-minus" x="0" y="31">−</text>
        <rect class="diff-bar del" x="11" y="25" width="20" height="5.5" rx="2.75"/>
      </g>
    </g>
    <text class="mn-t" x="0" y="25">Harness Patch</text>
    <text class="mn-s" x="0" y="41">Principle · Pattern</text>
  </g>

  <!-- BOTTOM STATION: Hardened Harness -->
  <g class="mg mn mn-def" data-id="n-harness" transform="translate(300,472)">
    <rect class="mn-card" x="-98" y="-24" width="196" height="48" rx="24"/>
    <circle class="mn-badge mn-badge-def" cx="-68" cy="0" r="15"/>
    <g transform="translate(-68,0)">
      <path d="M0,-9 L7.5,-5.5 L7.5,1.2 C7.5,5.8 3.8,8.6 0,10.2 C-3.8,8.6 -7.5,5.8 -7.5,1.2 L-7.5,-5.5 Z" class="ic ic-def"/>
      <path d="M-3,0.8 L-0.5,3.3 L3.8,-2.2" class="ic ic-def"/>
    </g>
    <text class="mn-t" x="14" y="4.5">Hardened Harness</text>
  </g>

  <!-- CENTER STAGE -->
  <g transform="translate(300,270)">

    <!-- MODE A: Frozen LLM + Layered Harness Armor (Steps 1, 2, 3, 5) -->
    <g class="mg stage-swap" data-id="agent-stage">
      <!-- Armor rings -->
      <g class="mg" data-id="harness-rings">
        <circle cx="0" cy="0" r="98" class="armor-ring armor-outer"/>
        <circle cx="0" cy="0" r="69" class="armor-ring armor-mid"/>
        <!-- Tool Control pill on top rim -->
        <g transform="translate(0,-98)">
          <rect class="rim-pill" x="-52" y="-11" width="104" height="22" rx="11"/>
          <g transform="translate(-37,0)" class="ic ic-def-sm">
            <rect x="-4" y="-1" width="8" height="6" rx="1.2"/>
            <path d="M-2.5,-1 L-2.5,-3.5 A2.5,2.5 0 0,1 2.5,-3.5 L2.5,-1"/>
          </g>
          <text class="rim-t" x="7" y="3.5">Tool Control</text>
        </g>
        <!-- Validators pill on bottom rim -->
        <g transform="translate(0,69)">
          <rect class="rim-pill" x="-46" y="-11" width="92" height="22" rx="11"/>
          <g transform="translate(-31,0)" class="ic ic-def-sm">
            <path d="M0,-5.5 L4.5,-3.2 L4.5,1 C4.5,3.6 2.2,5.2 0,6 C-2.2,5.2 -4.5,3.6 -4.5,1 L-4.5,-3.2 Z"/>
            <path d="M-2,0.5 L-0.3,2.2 L2.5,-1.3"/>
          </g>
          <text class="rim-t" x="7" y="3.5">Validators</text>
        </g>
      </g>

      <!-- Frozen LLM core -->
      <g class="mg" data-id="core">
        <circle cx="0" cy="0" r="41" class="core-disc"/>
        <!-- 6-ray geometric snowflake -->
        <g transform="translate(0,-10)" class="ic ic-ice">
          <path d="M0,-12 L0,12 M-10.4,-6 L10.4,6 M-10.4,6 L10.4,-6"/>
          <path d="M-2.5,-9 L0,-6.5 L2.5,-9 M-2.5,9 L0,6.5 L2.5,9 M-9,-2 L-5.8,-3.3 L-6.8,-6.5 M9,2 L5.8,3.3 L6.8,6.5 M-9,2 L-5.8,3.3 L-6.8,6.5 M9,-2 L5.8,-3.3 L6.8,-6.5"/>
          <circle cx="0" cy="0" r="2.2" class="ic-fill-ice"/>
        </g>
        <text class="core-t" x="0" y="18">Frozen LLM</text>
      </g>

      <!-- Step 1: Untrusted tool injection arrow -->
      <g class="mg stage-swap" data-id="inject">
        <path d="M-112,-116 C-98,-98 -82,-82 -68,-70" class="inj-path" marker-end="url(#ah-atk-sm)"/>
        <g transform="translate(-112,-130)">
          <rect class="inj-pill" x="-56" y="-12" width="112" height="24" rx="12"/>
          <path d="M-41,-6 L-45,1 L-40.5,1 L-43.5,6.5 L-37,-0.5 L-41.5,-0.5 Z" class="ic-fill-atk"/>
          <text class="inj-t" x="7" y="3.5">Tool Injection</text>
        </g>
      </g>

      <!-- Step 3: Armor locked / verified halo -->
      <g class="mg stage-swap" data-id="armor-lock">
        <circle cx="0" cy="0" r="105" class="armor-halo"/>
        <g transform="translate(74,-68)">
          <circle cx="0" cy="0" r="14" class="lock-badge"/>
          <path d="M-5,0.5 L-1.5,4 L5.5,-3.5" class="lock-check"/>
        </g>
      </g>
    </g>

    <!-- MODE B: DefDAG Lineage + New / Replay / Shadow Suite (Step 4 only) -->
    <g class="mg stage-swap" data-id="dag-stage">
      <!-- 3-icon evaluation suite strip above DefDAG -->
      <g class="mg" data-id="evalset" transform="translate(0,-136)">
        <g transform="translate(-72,0)">
          <rect class="ev ev-new" x="-30" y="-12" width="60" height="24" rx="12"/>
          <path d="M-14,-5 L-17.5,0.5 L-13.5,0.5 L-16,5.5 L-10.5,-0.5 L-14.5,-0.5 Z" class="ic-fill-atk"/>
          <text class="ev-t ev-t-atk" x="6" y="3.5">New</text>
        </g>
        <g transform="translate(0,0)">
          <rect class="ev ev-rep" x="-36" y="-12" width="72" height="24" rx="12"/>
          <g transform="translate(-21,0)" class="ic ic-muted">
            <path d="M-4.5,-1 A4.8,4.8 0 1,1 0,4.8"/>
            <path d="M-6.5,-2.5 L-4.5,-0.5 L-2,-2.2"/>
          </g>
          <text class="ev-t" x="7" y="3.5">Replay</text>
        </g>
        <g transform="translate(76,0)">
          <rect class="ev ev-shd" x="-37" y="-12" width="74" height="24" rx="12"/>
          <path d="M-21,-5 L-16,0 L-21,5 L-26,0 Z" class="ic ic-muted"/>
          <text class="ev-t" x="8" y="3.5">Shadow</text>
        </g>
        <path d="M0,14 L0,44" class="ev-drop" marker-end="url(#ah-def-sm)"/>
      </g>

      <!-- Visual DefDAG panel -->
      <g class="mg" data-id="dag" transform="translate(0,8)">
        <rect class="dag-bg" x="-114" y="-86" width="228" height="184" rx="16"/>
        <text class="dag-title" x="0" y="-63"><tspan class="dag-title-b">DefDAG</tspan><tspan class="dag-title-s"> · Patch Lineage</tspan></text>
        <!-- Directed curved lineage edges -->
        <g class="dag-edges">
          <path d="M-8,-28 C-28,-18 -44,-8 -52,-2"/>
          <path d="M8,-28 C28,-18 44,-8 52,-2"/>
          <path d="M-60,20 C-66,30 -72,36 -74,40" class="pruned"/>
          <path d="M-46,18 C-30,30 -18,38 -12,42" class="merge"/>
          <path d="M46,18 C30,30 18,38 12,42" class="merge"/>
        </g>
        <!-- Root node H0 -->
        <g transform="translate(0,-34)">
          <circle cx="0" cy="0" r="13" class="dag-node dag-root"/>
          <text class="dag-root-t" x="0" y="3.5">H₀</text>
        </g>
        <!-- Left branch: Shield patch -->
        <g transform="translate(-56,8)">
          <circle cx="0" cy="0" r="14" class="dag-node"/>
          <path d="M0,-6.5 L5.5,-3.8 L5.5,1 C5.5,4.2 2.8,6 0,7 C-2.8,6 -5.5,4.2 -5.5,1 L-5.5,-3.8 Z" class="ic ic-def-sm"/>
        </g>
        <!-- Right branch: Lock patch -->
        <g transform="translate(56,8)">
          <circle cx="0" cy="0" r="14" class="dag-node"/>
          <g class="ic ic-def-sm">
            <rect x="-4.5" y="-1" width="9" height="6.5" rx="1.4"/>
            <path d="M-2.8,-1 L-2.8,-4 A2.8,2.8 0 0,1 2.8,-4 L2.8,-1"/>
          </g>
        </g>
        <!-- Pruned branch leaf -->
        <circle cx="-76" cy="50" r="9.5" class="dag-node dag-pruned"/>
        <!-- Merged hero node -->
        <g transform="translate(0,50)">
          <circle cx="0" cy="0" r="21" class="dag-best-halo"/>
          <circle cx="0" cy="0" r="16" class="dag-node dag-best"/>
          <path d="M0,-8 L6.5,-4.8 L6.5,1 C6.5,4.8 3.2,7 0,8.4 C-3.2,7 -6.5,4.8 -6.5,1 L-6.5,-4.8 Z" class="ic ic-white"/>
          <path d="M-2.6,0.5 L-0.4,2.8 L3.2,-1.8" class="ic ic-white"/>
        </g>
        <g transform="translate(0,79)">
          <rect class="dag-pill" x="-44" y="-9.5" width="88" height="19" rx="9.5"/>
          <text class="dag-pill-t" x="0" y="3">Merged Patch</text>
        </g>
      </g>
    </g>

  </g>`;
  return svg;
}

const AUTOPLAY_MS = 5000;
const NODE_STEP: Record<string, number> = {
  'agent-stage': 0,
  'n-attack': 1,
  'n-attacks': 1,
  'n-defense': 2,
  'dag-stage': 3,
  'n-harness': 4,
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
  const hint = h('p', { class: 'method-hint' }, 'Swipe or scroll horizontally · ← → keys · click nodes on the flywheel');
  const deck = h('div', { class: 'method-deck', style: `--dur:${AUTOPLAY_MS}ms` }, bar, rail, track, hint);
  const player = h('div', { class: 'method-player' }, stage, deck);
  wrap.append(
    player,
    h(
      'p',
      { class: 'caption' },
      'Paper overview diagram: ',
      h('a', { href: `${import.meta.env.BASE_URL}figures/image.png`, target: '_blank', rel: 'noopener' }, 'Figure 2 — co-evolution pipeline (PNG)'),
      '.',
    ),
  );
  el.append(wrap);

  // Make diagram ring nodes clickable to jump directly to their step.
  for (const [id, stepIdx] of Object.entries(NODE_STEP)) {
    const g = svg.querySelector<SVGGElement>(`.mg[data-id="${id}"]`);
    if (!g) continue;
    g.classList.add('is-clickable');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Jump to step ${stepIdx + 1}: ${STEPS[stepIdx].title}`);
    g.addEventListener('click', () => goTo(stepIdx, true));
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

  // Keep the active slide aligned whenever the track resizes (window resize, orientation change).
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
      // Clear focus-pause briefly so clicking Play starts immediately.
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
