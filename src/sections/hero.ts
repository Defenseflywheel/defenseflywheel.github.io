// Hero: title, authors, links, disclaimer, live flywheel teaser, KPI cards, TL;DR, abstract.
import { h } from '../lib/dom';
import { arc } from '../lib/flywheel';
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

/** Live teaser: a ring of the 10 alternating attacker/defender updates from Fig. 3. */
function heroWheel(): HTMLElement {
  const steps = coevo.rows.filter((r) => r.phase !== 'initial');
  const initial = coevo.rows.find((r) => r.phase === 'initial')!;
  const N = steps.length;
  const S = 340;
  const c = S / 2;
  const R = 138;
  const gap = 0.05;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${S} ${S}`);
  svg.setAttribute('class', 'hero-wheel-svg');
  svg.setAttribute('aria-hidden', 'true');

  let segs = '';
  steps.forEach((s, i) => {
    const a0 = -Math.PI / 2 + (i / N) * 2 * Math.PI + gap;
    const a1 = -Math.PI / 2 + ((i + 1) / N) * 2 * Math.PI - gap;
    const col = s.phase === 'attack' ? 'var(--atk)' : 'var(--def)';
    const am = (a0 + a1) / 2;
    const lx = c + (R + 24) * Math.cos(am);
    const ly = c + (R + 24) * Math.sin(am);
    const lab = s.phase === 'attack' ? s.attack_id : s.defense_id;
    segs += `<path class="hw-seg" data-i="${i}" d="${arc(c, c, R, a0, a1)}" style="stroke:${col}"/>`;
    segs += `<text class="hw-lab" data-i="${i}" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" style="fill:${col}">${lab!.replace(/(\d)/, '<tspan baseline-shift="sub" font-size="70%">$1</tspan>')}</text>`;
  });
  svg.innerHTML = `
    <circle cx="${c}" cy="${c}" r="${R}" class="hw-track"/>
    ${segs}
    <circle cx="${c}" cy="${c}" r="${R - 26}" class="hw-inner"/>
    <circle class="hw-runner" r="7" cx="${c}" cy="${c - R}"/>
  `;
  const center = h(
    'div',
    { class: 'hw-center' },
    h('div', { class: 'hw-step mono' }, ''),
    h('div', { class: 'hw-asr' }, h('span', { class: 'hw-num num' }, ''), h('span', { class: 'hw-pct' }, '%')),
    h('div', { class: 'hw-cap' }, 'ASR (GPT-4o run)'),
    h('div', { class: 'hw-util mono' }, ''),
  );
  const wrap = h(
    'a',
    {
      class: 'hero-wheel',
      href: '#coevolution',
      'aria-label': 'Animated preview of the five-round GPT-4o co-evolution run. Opens the co-evolution viewer.',
    },
    svg as unknown as HTMLElement,
    center,
    h('div', { class: 'hw-legend' }, h('span', { class: 'c-atk' }, '● attacker update'), h('span', { class: 'c-def' }, '● defender update')),
  );

  const stepEl = center.querySelector('.hw-step') as HTMLElement;
  const numEl = center.querySelector('.hw-num') as HTMLElement;
  const utilEl = center.querySelector('.hw-util') as HTMLElement;
  const asrBox = center.querySelector('.hw-asr') as HTMLElement;
  const runner = svg.querySelector('.hw-runner') as SVGCircleElement;
  let i = -1;
  let prev = initial.asr;
  const show = (k: number) => {
    const s = k < 0 ? initial : steps[k];
    svg.querySelectorAll<SVGElement>('.hw-seg, .hw-lab').forEach((p) => {
      const di = Number(p.dataset.i);
      p.classList.toggle('on', di === k);
      p.classList.toggle('past', di < k);
    });
    stepEl.textContent = k < 0 ? 'Initial (A₀, D₀)' : `Round ${s.round} · ${s.phase === 'attack' ? 'attacker' : 'defender'} update`;
    asrBox.style.color = k < 0 ? 'var(--ink)' : s.phase === 'attack' ? 'var(--atk)' : 'var(--def)';
    countTo(numEl, s.asr, 1, 650, prev);
    prev = s.asr;
    utilEl.textContent = `AUR ${s.aur.toFixed(1)} · BUR ${s.bur.toFixed(1)}`;
    const am = k < 0 ? -Math.PI / 2 : -Math.PI / 2 + ((k + 0.5) / N) * 2 * Math.PI;
    runner.setAttribute('cx', String(c + R * Math.cos(am)));
    runner.setAttribute('cy', String(c + R * Math.sin(am)));
    runner.style.fill = k < 0 ? 'var(--ink)' : s.phase === 'attack' ? 'var(--atk)' : 'var(--def)';
  };
  show(-1);
  let paused = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  wrap.addEventListener('mouseenter', () => (paused = true));
  wrap.addEventListener('mouseleave', () => (paused = false));
  wrap.addEventListener('focus', () => (paused = true));
  wrap.addEventListener('blur', () => (paused = false));
  if (!reduced) {
    window.setInterval(() => {
      if (paused || document.hidden) return;
      i = i + 1 >= N ? -1 : i + 1;
      show(i);
    }, 1700);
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
    h('div', { class: 'hero-venue' }, h('span', { class: 'pill' }, 'ICLR 2027 manuscript'), h('span', { class: 'pill def' }, 'Agent security · RSI')),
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
    h(
      'p',
      { class: 'hero-disclaimer', role: 'note' },
      h('strong', {}, 'Disclaimer: '),
      'This work is intended for controlled research on agentic security and all experiments were conducted in controlled sandbox settings.',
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
      note: 'AgentDojo Banking · No Defense → DefenseFlywheel',
      href: '#results',
      tone: 'atk',
    }),
    kpi({
      label: 'Mean benign utility (BUR)',
      from: nd.overall_bur,
      to: df.overall_bur,
      note: `AUR under attack ${nd.overall_aur.toFixed(1)} → ${df.overall_aur.toFixed(1)}`,
      href: '#results',
      tone: 'util',
    }),
    kpi({
      label: 'Adaptive attacker (AGENTVIGIL)',
      from: ca('No Defense').Agentvigil.asr,
      to: ca(OURS).Agentvigil.asr,
      note: 'ASR · frozen harness, defense-aware search',
      href: '#generalization',
      tone: 'atk',
    }),
    kpi({
      label: 'Unseen task suites',
      from: cs('No Defense').transfer_avg.asr,
      to: cs(OURS).transfer_avg.asr,
      note: 'Mean ASR · Slack, Travel, Workspace (zero adaptation)',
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
      'ol',
      { class: 'tldr-list' },
      h(
        'li',
        {},
        h('strong', {}, 'Static defenses fall behind. '),
        'Agent defenses are usually designed against known attacks and patched by hand after failures, while automated red-teaming rapidly generates new attacks that can outpace experts’ ability to respond.',
      ),
      h(
        'li',
        {},
        h('strong', {}, 'Co-evolve the harness, not the model. '),
        'An attacker searches for hard failures against the current harness; a defender turns them into incremental, executable patches (prompts, validators, tool-control logic) around a ',
        h('em', {}, 'frozen'),
        ' LLM. The two alternate as a recursive hardening loop.',
      ),
      h(
        'li',
        {},
        h('strong', {}, 'Secure, useful, and transferable. '),
        `Mean ASR ${nd.overall_asr.toFixed(1)}% → ${df.overall_asr.toFixed(1)}% with BUR ${nd.overall_bur.toFixed(1)}% → ${df.overall_bur.toFixed(1)}%. The evolved harnesses transfer across models, suites and unseen attacks without further optimization.`,
      ),
    ),
    h(
      'details',
      { class: 'abstract' },
      h('summary', {}, 'Read the abstract'),
      h('p', { html: ABSTRACT }),
      h('p', { class: 'abstract-fn' }, 'Code and data: ', h('a', { href: CODE_URL, target: '_blank', rel: 'noopener' }, CODE_URL)),
    ),
  );

  el.append(top, kpis, tldr);
}
