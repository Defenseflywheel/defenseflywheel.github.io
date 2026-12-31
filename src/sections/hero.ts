// Hero: title, authors, links, disclaimer, live flywheel teaser, KPI cards, TL;DR, abstract.
import { h } from '../lib/dom';
import { arc, wedge } from '../lib/flywheel';
import { countTo } from '../lib/chart';
import { coevo, crossAttack, crossScenario, mainRow, OURS } from '../data';

export const CODE_URL = 'https://github.com/microsoft/DefenseFlywheel';
// TODO(authors): fill in once available. Buttons render as clearly-marked placeholders while null.
export const PAPER_URL: string | null = null;
export const ARXIV_URL: string | null = null;

const ABSTRACT =
  'Existing defenses for LLM agents are often static: designed against known attacks, evaluated on fixed benchmarks, and manually updated after failures. This paradigm struggles to keep pace with the evolving attack surfaces, model behaviors, and environments of long-running agents. Extending emerging recursive self-improvement (RSI) paradigms to agent security, we introduce <strong>DefenseFlywheel</strong>, an attack–defense co-evolution framework that iteratively hardens executable agent harnesses while keeping the underlying model frozen. DefenseFlywheel treats evolving attacks as an adversarial curriculum: an attacker iteratively discovers hard failures against the current defense stack, while a defender proposes harness-level patches spanning prompts, validators, and tool-control logic. Across five victim models on AgentDojo’s Banking suite, DefenseFlywheel reduces attack success from 36.3% to <strong>3.2%</strong>, with negligible decrease in benign task completion and improved completion under attack. The evolved harnesses transfer across models and task suites without further optimization and generalize to unseen attacks, reducing attack success from 77.5% to 20.0% against an adaptive attacker. Case studies on OpenClaw and VisualWebArena further support applicability to general-purpose and browser-agent harnesses. Ablations show that harness-level evolution achieves stronger security and utility than prompt optimization, highlighting executable harnesses as an effective optimization surface for recursive agent defense.';

const ICONS = {
  paper: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  arxiv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 19L12 5l7 14M8 13h8"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
  cite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M7 7h4v4c0 3-2 5-4 6M14 7h4v4c0 3-2 5-4 6"/></svg>',
};

function linkBtn(label: string, url: string | null, icon: string, primary = false): HTMLElement {
  if (!url) {
    return h(
      'span',
      { class: 'btn is-todo', role: 'link', 'aria-disabled': 'true', title: `${label} link coming soon (TODO)` },
      h('span', { html: icon, style: 'display:contents' }),
      label,
      h('span', { class: 'todo' }, 'TODO'),
    );
  }
  return h(
    'a',
    { class: `btn${primary ? ' primary' : ''}`, href: url, target: url.startsWith('#') ? null : '_blank', rel: 'noopener' },
    h('span', { html: icon, style: 'display:contents' }),
    label,
  );
}

/** Data-driven polar ASR co-evolution instrument from Fig. 3 (GPT-4o run). */
function heroWheel(): HTMLElement {
  const all = coevo.rows; // 11 chronological steps: Init (A0,D0) + A1,D1..A5,D5
  const N = all.length;
  const S = 420;
  const c = S / 2;
  const R_hub = 80;
  const R_bur = 86;
  const R_base = 94;
  const R_max = 166;
  const R_grp = 171;
  const R_lab = 186;
  const C_bur = 2 * Math.PI * R_bur;

  const rOf = (asr: number) => R_base + (Math.max(0, Math.min(100, asr)) / 100) * (R_max - R_base);
  const aStart = -Math.PI / 2 + 0.25;
  const aSpan = 2 * Math.PI - 0.5;
  const dA = aSpan / N;

  const pts = all.map((row, k) => {
    const a0 = aStart + k * dA + 0.04;
    const a1 = aStart + (k + 1) * dA - 0.04;
    const am = (a0 + a1) / 2;
    const r = rOf(row.asr);
    const x = c + r * Math.cos(am);
    const y = c + r * Math.sin(am);
    const lx = c + R_lab * Math.cos(am);
    const ly = c + R_lab * Math.sin(am);
    const shortLab = k === 0 ? 'A0' : row.phase === 'attack' ? row.attack_id! : row.defense_id!;
    return { row, k, a0, a1, am, r, x, y, lx, ly, shortLab };
  });

  // Polar reference rings (25%, 50%, 75%, 100% ASR)
  let gridSvg = `<circle cx="${c}" cy="${c}" r="${R_max}" class="hw-grid-outer"/>`;
  gridSvg += `<circle cx="${c}" cy="${c}" r="${R_base}" class="hw-grid-base"/>`;
  for (const pct of [25, 50, 75]) {
    const gr = rOf(pct);
    gridSvg += `<circle cx="${c}" cy="${c}" r="${gr.toFixed(2)}" class="hw-grid-ring"/>`;
    gridSvg += `<text class="hw-scale-lab" x="${c}" y="${(c - gr + 3).toFixed(1)}">${pct}${pct === 75 ? '%' : ''}</text>`;
  }

  // Subtle radial spokes & round-pair brackets (R1..R5)
  for (const splitK of [1, 3, 5, 7, 9]) {
    const a = aStart + splitK * dA;
    gridSvg += `<line class="hw-spoke" x1="${(c + R_base * Math.cos(a)).toFixed(1)}" y1="${(c + R_base * Math.sin(a)).toFixed(1)}" x2="${(c + R_max * Math.cos(a)).toFixed(1)}" y2="${(c + R_max * Math.sin(a)).toFixed(1)}"/>`;
  }
  for (let rIdx = 0; rIdx < 5; rIdx++) {
    const kA = 1 + rIdx * 2;
    const kD = kA + 1;
    const ga0 = pts[kA].a0;
    const ga1 = pts[kD].a1;
    gridSvg += `<path class="hw-round-arc" d="${arc(c, c, R_grp, ga0, ga1)}"/>`;
  }

  // Polar soft area under the sawtooth trajectory
  const outerCurve = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join('');
  const baseReturn = [...pts]
    .reverse()
    .map((p) => `L${(c + R_base * Math.cos(p.am)).toFixed(2)},${(c + R_base * Math.sin(p.am)).toFixed(2)}`)
    .join('');
  const areaPath = `${outerCurve}${baseReturn}Z`;

  // Radial ASR wedges & clickable slice targets
  let slotsSvg = '';
  for (const p of pts) {
    const tone = `tone-${p.row.phase}`;
    const labelHtml =
      p.k === 0
        ? 'A<tspan baseline-shift="sub" font-size="70%">0</tspan>'
        : p.shortLab.replace(/(\d)/, '<tspan baseline-shift="sub" font-size="70%">$1</tspan>');
    const aria =
      p.k === 0
        ? `Initial (A0, D0): ASR ${p.row.asr.toFixed(1)}%, BUR ${p.row.bur.toFixed(1)}%`
        : `Round ${p.row.round} ${p.row.phase} ${p.shortLab}: ASR ${p.row.asr.toFixed(1)}%, BUR ${p.row.bur.toFixed(1)}%`;
    slotsSvg += `
      <g class="hw-slot ${tone}" data-k="${p.k}" tabindex="0" role="button" aria-label="${aria}">
        <path class="hw-hit" d="${wedge(c, c, R_base, R_lab + 12, p.a0, p.a1)}"/>
        <path class="hw-wedge ${tone}" d="${wedge(c, c, R_base, p.r, p.a0, p.a1)}"/>
        <path class="hw-cap-arc ${tone}" d="${arc(c, c, p.r, p.a0, p.a1)}"/>
        <text class="hw-lab ${tone}" x="${p.lx.toFixed(1)}" y="${p.ly.toFixed(1)}">${labelHtml}</text>
      </g>`;
  }

  // Polar sawtooth trajectory segments & vertices
  let trajSvg = `<path class="hw-area" d="${areaPath}"/>`;
  for (let k = 1; k < N; k++) {
    const a = pts[k - 1];
    const b = pts[k];
    trajSvg += `<line class="hw-traj-seg tone-${b.row.phase}" data-k="${k}" x1="${a.x.toFixed(2)}" y1="${a.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}"/>`;
  }
  for (const p of pts) {
    trajSvg += `<circle class="hw-vtx tone-${p.row.phase}" data-k="${p.k}" cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="3.4"/>`;
  }

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${S} ${S}`);
  svg.setAttribute('class', 'hero-wheel-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Polar ASR co-evolution flywheel showing attack spikes shrinking and defense valleys tightening from 75.0% down to 11.4% across five rounds.');

  svg.innerHTML = `
    <g class="hw-grid">${gridSvg}</g>
    <g class="hw-slots">${slotsSvg}</g>
    <g class="hw-traj">${trajSvg}</g>
    <circle cx="${c}" cy="${c}" r="${R_bur}" class="hw-bur-track"/>
    <circle cx="${c}" cy="${c}" r="${R_bur}" class="hw-bur-arc" transform="rotate(-90 ${c} ${c})" stroke-dasharray="${C_bur.toFixed(2)}" stroke-dashoffset="${C_bur.toFixed(2)}"/>
    <circle cx="${c}" cy="${c}" r="${R_hub}" class="hw-inner"/>
    <g class="hw-runner-g" style="transform:translate(${pts[0].x.toFixed(2)}px,${pts[0].y.toFixed(2)}px)">
      <circle class="hw-ping" cx="0" cy="0" r="10"/>
      <circle class="hw-runner" cx="0" cy="0" r="5.5"/>
    </g>
  `;

  // Mini 11-point linear ASR sparkline inside center dial
  const spW = 112;
  const spH = 24;
  const spPts = all.map((r, k) => ({
    x: 6 + (k / (N - 1)) * (spW - 12),
    y: spH - 3 - (r.asr / 100) * (spH - 6),
    phase: r.phase,
  }));
  let spSegs = '';
  for (let k = 1; k < N; k++) {
    const a = spPts[k - 1];
    const b = spPts[k];
    spSegs += `<line class="hw-sp-seg tone-${b.phase}" data-k="${k}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`;
  }
  const sparkEl = h('span', {
    class: 'hw-spark-wrap',
    html: `<svg class="hw-spark" viewBox="0 0 ${spW} ${spH}" aria-hidden="true">
      ${spSegs}
      <circle class="hw-sp-dot" cx="${spPts[0].x.toFixed(1)}" cy="${spPts[0].y.toFixed(1)}" r="3"/>
    </svg>`,
  });

  const center = h(
    'div',
    { class: 'hw-center' },
    h('div', { class: 'hw-step mono' }, ''),
    h('div', { class: 'hw-asr' }, h('span', { class: 'hw-num num' }, ''), h('span', { class: 'hw-pct' }, '%')),
    h('div', { class: 'hw-delta mono' }, ''),
    sparkEl,
    h('div', { class: 'hw-util mono' }, ''),
  );

  const stage = h('div', { class: 'hw-stage' }, svg as unknown as HTMLElement, center);
  const legendRow = h(
    'div',
    { class: 'hw-legend' },
    h('span', { class: 'c-atk' }, '● Attack (ASR ↑)'),
    h('span', { class: 'c-def' }, '● Defense (ASR ↓)'),
    h('span', { class: 'c-util' }, '○ BUR ring'),
  );
  const ctaRow = h(
    'div',
    { class: 'hw-cta' },
    h('a', { class: 'hw-link', href: '#coevolution' }, 'Explore full trajectory & patches →'),
  );
  const wrap = h('div', { class: 'hero-wheel' }, stage, legendRow, ctaRow);

  const stepEl = center.querySelector('.hw-step') as HTMLElement;
  const numEl = center.querySelector('.hw-num') as HTMLElement;
  const deltaEl = center.querySelector('.hw-delta') as HTMLElement;
  const utilEl = center.querySelector('.hw-util') as HTMLElement;
  const asrBox = center.querySelector('.hw-asr') as HTMLElement;
  const runnerG = svg.querySelector('.hw-runner-g') as SVGGElement;
  const runnerDot = svg.querySelector('.hw-runner') as SVGCircleElement;
  const pingDot = svg.querySelector('.hw-ping') as SVGCircleElement;
  const burArc = svg.querySelector('.hw-bur-arc') as SVGCircleElement;
  const spDot = sparkEl.querySelector('.hw-sp-dot') as SVGCircleElement;

  let cur = 0;
  let prevAsr = all[0].asr;

  const show = (k: number) => {
    cur = k;
    const p = pts[k];
    const s = p.row;
    const color = k === 0 ? 'var(--ink)' : s.phase === 'attack' ? 'var(--atk)' : 'var(--def)';

    svg.querySelectorAll<SVGElement>('.hw-slot').forEach((el) => {
      const dk = Number(el.dataset.k);
      el.classList.toggle('on', dk === k);
      el.classList.toggle('past', dk < k);
    });
    svg.querySelectorAll<SVGElement>('.hw-traj-seg, .hw-vtx').forEach((el) => {
      const dk = Number(el.dataset.k);
      el.classList.toggle('on', dk === k);
      el.classList.toggle('past', dk <= k);
    });
    sparkEl.querySelectorAll<SVGElement>('.hw-sp-seg').forEach((el) => {
      const dk = Number(el.dataset.k);
      el.classList.toggle('past', dk <= k);
    });

    stepEl.textContent = k === 0 ? 'INIT · (A₀, D₀)' : `R${s.round} · ${s.phase === 'attack' ? 'ATTACK' : 'DEFENSE'}`;
    asrBox.style.color = color;
    countTo(numEl, s.asr, 1, 560, prevAsr);
    prevAsr = s.asr;

    if (k === 0) {
      deltaEl.textContent = 'Initial ASR';
      deltaEl.className = 'hw-delta mono is-init';
    } else {
      const diff = s.asr - all[k - 1].asr;
      deltaEl.textContent = `${diff >= 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)} pp`;
      deltaEl.className = `hw-delta mono ${s.phase === 'attack' ? 'is-atk' : 'is-def'}`;
    }

    utilEl.textContent = `BUR ${s.bur.toFixed(0)}% · AUR ${s.aur.toFixed(0)}%`;
    burArc.setAttribute('stroke-dashoffset', (C_bur * (1 - s.bur / 100)).toFixed(2));
    runnerG.style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px)`;
    runnerDot.style.fill = color;
    pingDot.style.stroke = color;
    spDot.setAttribute('cx', spPts[k].x.toFixed(1));
    spDot.setAttribute('cy', spPts[k].y.toFixed(1));
    spDot.style.fill = color;
  };

  let paused = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  svg.querySelectorAll<SVGGElement>('.hw-slot').forEach((slot) => {
    const dk = Number(slot.dataset.k);
    const pick = () => {
      paused = true;
      show(dk);
    };
    slot.addEventListener('pointerenter', pick);
    slot.addEventListener('click', pick);
    slot.addEventListener('focus', pick);
    slot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick();
      }
    });
  });

  wrap.addEventListener('pointerenter', () => (paused = true));
  wrap.addEventListener('pointerleave', () => (paused = false));
  wrap.addEventListener('focusin', () => (paused = true));
  wrap.addEventListener('focusout', (e) => {
    if (!wrap.contains(e.relatedTarget as Node | null)) paused = false;
  });

  if (!reduced) {
    show(0);
    window.setInterval(() => {
      if (paused || document.hidden) return;
      show((cur + 1) % N);
    }, 1850);
  } else {
    show(N - 1);
  }
  return wrap;
}

function kpi(opts: { label: string; from: number; to: number; unit?: string; note: string; href: string; tone: 'atk' | 'util' }) {
  const toEl = h('span', { class: 'kpi-to num' }, opts.to.toFixed(1));
  const card = h(
    'a',
    { class: `kpi kpi-${opts.tone}`, href: opts.href },
    h('div', { class: 'kpi-label' }, opts.label),
    h(
      'div',
      { class: 'kpi-vals' },
      h('span', { class: 'kpi-from num' }, opts.from.toFixed(1)),
      h('span', { class: 'kpi-arrow', 'aria-hidden': 'true' }, '→'),
      toEl,
      h('span', { class: 'kpi-unit' }, opts.unit ?? '%'),
    ),
    h('div', { class: 'kpi-note' }, opts.note),
  );
  card.setAttribute('aria-label', `${opts.label}: from ${opts.from.toFixed(1)}% to ${opts.to.toFixed(1)}%. ${opts.note}`);
  const io = new IntersectionObserver(
    (es) => {
      if (es.some((e) => e.isIntersecting)) {
        countTo(toEl, opts.to, 1, 1100, opts.from);
        io.disconnect();
      }
    },
    { threshold: 0.4 },
  );
  io.observe(card);
  return card;
}

export function mountHero(el: HTMLElement): void {
  const nd = mainRow('No Defense');
  const df = mainRow(OURS);
  const ca = (name: string) => crossAttack.rows.find((r) => r.defense === name)!;
  const cs = (name: string) => crossScenario.rows.find((r) => r.defense === name)!;

  const authors = [
    ['Wenjie Fu', '1', '*'],
    ['Xiaoting Qin', '2', '†'],
    ['Jue Zhang', '2', '†'],
    ['Qingwei Lin', '2', ''],
    ['Saravan Rajmohan', '2', ''],
    ['Qi Zhang', '2', ''],
  ];

  const left = h(
    'div',
    { class: 'hero-text' },
    h('div', { class: 'hero-venue' }, h('span', { class: 'pill' }, 'ICLR 2027 manuscript')),
    h('h1', { class: 'hero-title' }, 'DefenseFlywheel'),
    h('p', { class: 'hero-sub' }, 'Recursive Agent Harness Hardening via Attack–Defense Co-Evolution'),
    h(
      'p',
      { class: 'hero-authors' },
      authors.map(([n, a, m], i) => [h('span', { class: 'author' }, n, h('sup', {}, a + m)), i < authors.length - 1 ? ', ' : '']),
    ),
    h('p', { class: 'hero-affil' }, h('span', {}, h('sup', {}, '1'), 'Peking University'), h('span', {}, h('sup', {}, '2'), 'Microsoft')),
    h('p', { class: 'hero-notes' }, '*Work is done during an internship at Microsoft. †Corresponding authors.'),
    h(
      'div',
      { class: 'hero-links' },
      linkBtn('Paper', PAPER_URL, ICONS.paper, true),
      linkBtn('arXiv', ARXIV_URL, ICONS.arxiv),
      linkBtn('Code', CODE_URL, ICONS.code),
      linkBtn('BibTeX', '#cite', ICONS.cite),
    ),
  );

  const top = h('div', { class: 'hero-grid wrap-wide' }, left, h('div', { class: 'hero-visual' }, heroWheel()));

  const kpis = h(
    'div',
    { class: 'kpis wrap-wide', role: 'list', 'aria-label': 'Headline results' },
    kpi({
      label: 'Mean attack success, 5 LLMs',
      from: nd.overall_asr,
      to: df.overall_asr,
      note: 'AgentDojo Banking · 5 LLMs',
      href: '#results',
      tone: 'atk',
    }),
    kpi({
      label: 'Mean benign utility (BUR)',
      from: nd.overall_bur,
      to: df.overall_bur,
      note: `AUR under attack: ${nd.overall_aur.toFixed(1)} → ${df.overall_aur.toFixed(1)}%`,
      href: '#results',
      tone: 'util',
    }),
    kpi({
      label: 'Adaptive attacker (AGENTVIGIL)',
      from: ca('No Defense').Agentvigil.asr,
      to: ca(OURS).Agentvigil.asr,
      note: 'Frozen harness vs. adaptive search',
      href: '#generalization',
      tone: 'atk',
    }),
    kpi({
      label: 'Unseen task suites',
      from: cs('No Defense').transfer_avg.asr,
      to: cs(OURS).transfer_avg.asr,
      note: 'Slack, Travel, Workspace (zero-shot)',
      href: '#generalization',
      tone: 'atk',
    }),
  );
  kpis.querySelectorAll('.kpi').forEach((k) => k.setAttribute('role', 'listitem'));

  const tldr = h(
    'div',
    { class: 'tldr wrap-wide' },
    h('div', { class: 'tldr-label mono' }, 'TL;DR'),
    h(
      'p',
      { class: 'tldr-lead' },
      h('strong', {}, 'DefenseFlywheel'),
      ' hardens tool-using agents via ',
      h('strong', { class: 'c-def' }, 'attack–defense co-evolution'),
      ': an attacker discovers failures against the current defense while a defender patches the executable harness—prompts, validators, and tool-control logic—around a frozen LLM.',
    ),
    h(
      'p',
      { class: 'tldr-sub' },
      'On AgentDojo Banking, mean ASR drops ',
      h('strong', { class: 'num' }, `${nd.overall_asr.toFixed(1)}%`),
      ' → ',
      h('strong', { class: 'c-def num' }, `${df.overall_asr.toFixed(1)}%`),
      ` with utility intact (BUR ${nd.overall_bur.toFixed(1)}% → ${df.overall_bur.toFixed(1)}%), transferring zero-shot across models, suites, and unseen attacks.`,
    ),
    h(
      'details',
      { class: 'abstract' },
      h('summary', {}, 'Read the full abstract'),
      h('p', { html: ABSTRACT }),
      h('p', { class: 'abstract-fn' }, 'Code and data: ', h('a', { href: CODE_URL, target: '_blank', rel: 'noopener' }, CODE_URL)),
    ),
  );

  el.append(top, kpis, tldr);
}
