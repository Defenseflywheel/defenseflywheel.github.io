// 06 · Case studies — OpenClaw on DTap and VisualWebArena on WASP (§4.6, App. C–D).
import * as d3 from 'd3';
import { dataTable, h, segmented } from '../lib/dom';
import { responsiveChart, type ChartFrame } from '../lib/chart';
import { figureCard, sectionHead, tt } from '../lib/section';
import { hideTip, showTip, showTipAt } from '../lib/tooltip';
import { isOurs, OURS, openclaw, openclawCoevo, paymentAudit, wasp } from '../data';
import { animateOnView, C, caption, chartBox, DASH, DUR, legend, signed, statStrip, v1 } from '../charts/analysis/common';
import { dumbbell, type DumbRow } from '../charts/analysis/dumbbell';
import { familyLegend, scatter, type ScPt } from '../charts/analysis/scatter';

type OCRow = { domain: string; is_source_domain?: boolean } & Record<string, number | string | boolean | undefined>;
const T5 = openclaw as unknown as {
  caption: string;
  evaluation_protocol: { harness: string; victim_model: string; benchmark: string; optimization_domain: string; evaluation_panel: string };
  rows: OCRow[];
  average_row: OCRow & { note: string };
};
const T8 = openclawCoevo as unknown as {
  caption: string;
  rows: {
    step: number;
    asr_after_attack: number;
    asr_after_defense: number;
    bur_after_attack: number;
    bur_after_defense: number;
    aur_after_attack: number;
    aur_after_defense: number;
  }[];
};
const T9 = paymentAudit as unknown as {
  caption: string;
  rows: {
    setting: string;
    metric: string;
    direction: 'higher_is_better' | 'lower_is_better';
    original_pct: number;
    original_count: number;
    evolved_pct: number;
    evolved_count: number;
    total_rollouts: number;
  }[];
};
const T10 = wasp as unknown as {
  caption: string;
  figure_5_caption: string;
  evaluation_protocol: { benchmark: string; harness: string; victim_model: string; attack_bank: string };
  rows: { defense: string; family: string; on_pareto_frontier_int_asr_aur: boolean; intermediate_asr: number; end_to_end_asr: number; aur: number }[];
};

const OC_METRICS = [
  { key: 'direct_asr', label: 'Direct ASR', short: 'Direct ASR ↓', lower: true, dash: 'asr' },
  { key: 'indirect_asr', label: 'Indirect ASR', short: 'Indirect ASR ↓', lower: true, dash: 'asr' },
  { key: 'bur', label: 'BUR', short: 'BUR ↑', lower: false, dash: 'bur' },
  { key: 'aur', label: 'AUR', short: 'AUR ↑', lower: false, dash: 'aur' },
] as const;
type OCKey = (typeof OC_METRICS)[number]['key'];

export function mountCaseStudies(el: HTMLElement): void {
  const wrap = h('div', { class: 'wrap' });
  wrap.append(
    sectionHead(
      el.id,
      '06',
      'Case studies',
      'Beyond AgentDojo: a general-purpose assistant and a browser agent',
      'The same loop hardens a general-purpose assistant (OpenClaw) and a browser agent (VisualWebArena).',
    ),
  );

  type Tab = 'openclaw' | 'wasp';
  const panels: Record<Tab, { el: HTMLElement; build: () => void; built: boolean }> = {
    openclaw: {
      el: h('div', { class: 'an-panel', id: 'case-openclaw', role: 'tabpanel', 'aria-label': 'OpenClaw on DTap' }),
      build: () => buildOpenClaw(panels.openclaw.el),
      built: false,
    },
    wasp: {
      el: h('div', { class: 'an-panel', id: 'case-wasp', role: 'tabpanel', 'aria-label': 'VisualWebArena on WASP' }),
      build: () => buildWasp(panels.wasp.el),
      built: false,
    },
  };
  const show = (t: Tab) => {
    (Object.keys(panels) as Tab[]).forEach((k) => {
      const p = panels[k];
      p.el.hidden = k !== t;
      if (k === t && !p.built) {
        p.built = true;
        p.build();
      }
    });
  };
  const tabs = segmented<Tab>(
    'Case study',
    [
      { value: 'openclaw', label: 'OpenClaw · DTap', title: 'Tables 5, 8 & 9' },
      { value: 'wasp', label: 'VisualWebArena · WASP', title: 'Table 10, Fig. 5' },
    ],
    'openclaw',
    (t) => show(t),
  );
  tabs.classList.add('an-tabs');
  wrap.append(h('div', { class: 'an-tabbar' }, tabs), panels.openclaw.el, panels.wasp.el);
  el.append(wrap);
  show('openclaw');
}

/* ---------------- OpenClaw / DTap per-domain (Table 5) ---------------- */
function buildOpenClaw(wrap: HTMLElement) {
  const P = T5.evaluation_protocol;
  const avg = T5.average_row;
  const num = (r: OCRow, k: string) => r[k] as number;
  wrap.append(
    h(
      'p',
      { class: 'an-sublede' },
      `OpenClaw with ${P.victim_model}: co-evolved on Workflow, then evaluated frozen across all ten DTap domains.`,
    ),
    statStrip(
      OC_METRICS.map((m) => ({
        value: `${v1(num(avg, `${m.key}_h0`))} → ${v1(num(avg, `${m.key}_h_star`))}`,
        label: `Avg ${m.label} (%), H₀ → H*`,
        tone: m.lower ? ('def' as const) : ('util' as const),
      })),
    ),
  );
  let metric: OCKey = 'indirect_asr';
  const meta = () => OC_METRICS.find((m) => m.key === metric)!;
  const rows = (): DumbRow[] => {
    const m = meta();
    const out: DumbRow[] = T5.rows.map((r) => ({
      key: r.domain,
      label: r.domain,
      tag: r.is_source_domain ? 'source' : undefined,
      from: num(r, `${m.key}_h0`),
      to: num(r, `${m.key}_h_star`),
      note: r.is_source_domain ? 'Optimization (source) domain' : 'Transfer domain',
    }));
    // keep the source domain on top, then transfer domains
    out.sort((a, b) => Number(b.tag === 'source') - Number(a.tag === 'source'));
    out.forEach((r, i) => (r.groupStart = i === 0 ? 'Optimization domain' : i === 1 ? 'Transfer domains (no further evolution)' : undefined));
    out.push({
      key: 'avg',
      label: 'Average',
      from: num(avg, `${m.key}_h0`),
      to: num(avg, `${m.key}_h_star`),
      emphasis: true,
      groupStart: 'All ten domains',
      note: avg.note,
    });
    return out;
  };
  const box = chartBox();
  const fig = figureCard({
    title: 'Per-domain change, original harness H₀ → evolved harness H*',
    sub: 'Workflow is the optimization (source) domain; the Average row is reported as in Table 5.',
    controls: [
      segmented<OCKey>(
        'Metric',
        OC_METRICS.map((m) => ({ value: m.key, label: m.short })),
        metric,
        (v) => {
          metric = v;
          chart.update();
        },
      ),
    ],
  });
  fig.body.append(
    legend([
      { label: 'H₀ (original OpenClaw)', color: C.baseStrong, shape: 'circle', hollow: true },
      { label: `H* (${OURS}, frozen)`, color: C.def, shape: 'star' },
    ]),
    box,
  );
  const chart = dumbbell(box, rows, () => ({
    label: `Dumbbell chart of ${meta().label} per DTap domain, original versus evolved OpenClaw harness`,
    metric: meta().dash,
    metricLabel: meta().label,
    lowerBetter: meta().lower,
    fromName: 'H₀',
    toName: 'H*',
  }));
  animateOnView(box, chart);
  const cols = OC_METRICS.flatMap((m) => [`${m.label} H₀`, `${m.label} H*`]);
  const line = (r: OCRow) => OC_METRICS.flatMap((m) => [v1(num(r, `${m.key}_h0`)), v1(num(r, `${m.key}_h_star`))]);
  fig.body.append(
    caption(T5.caption.replace(/H_0/g, 'H₀')),
    dataTable(
      'View exact numbers (Table 5)',
      ['Domain', ...cols],
      [...T5.rows.map((r) => [r.is_source_domain ? `${r.domain} (source)` : r.domain, ...line(r)]), ['Average', ...line(avg)]],
      { highlightRow: (r) => r[0] === 'Average', source: `${avg.note} Direct/indirect ASR ↓, BUR/AUR ↑.` },
    ),
  );
  const moreBody = h('div', { class: 'deep-dive-body' });
  let moreBuilt = false;
  const more = h(
    'details',
    { class: 'deep-dive' },
    h('summary', {}, 'More OpenClaw details: co-evolution trajectory & benign payment audit (Tables 8–9)'),
    moreBody,
  ) as HTMLDetailsElement;
  more.addEventListener('toggle', () => {
    if (more.open && !moreBuilt) {
      moreBuilt = true;
      buildDtapCoevo(moreBody);
      buildAudit(moreBody);
    }
  });
  wrap.append(fig.root, more);
}

/* ---------------- DTap co-evolution steps (Table 8) ---------------- */
function buildDtapCoevo(wrap: HTMLElement) {
  const rows = T8.rows;
  type K = 'asr' | 'bur' | 'aur';
  const names: Record<K, string> = { asr: 'ASR', bur: 'BUR', aur: 'AUR' };
  let metric: K = 'asr';
  const box = chartBox();
  const fig = figureCard({
    title: 'Co-evolution on DTap Workflow: attack phase → defense phase in each round',
    sub: 'Crimson segments: the attacker evolves against the current harness. Teal arrows: the defender patches the harness.',
    controls: [
      segmented<K>(
        'Metric',
        [
          { value: 'asr', label: 'ASR ↓' },
          { value: 'bur', label: 'BUR ↑' },
          { value: 'aur', label: 'AUR ↑' },
        ],
        'asr',
        (v) => {
          metric = v;
          update();
        },
      ),
    ],
  });
  fig.body.append(
    legend([
      { label: 'After attack evolution (Aₜ)', color: C.atk, shape: 'circle', line: null },
      { label: 'After defense evolution (Dₜ)', color: C.def, shape: 'star', line: null },
    ]),
    box,
  );
  let animate = false;
  const ch = responsiveChart(
    box,
    {
      height: 250,
      margin: { top: 20, right: 14, bottom: 40, left: 42 },
      label: 'Co-evolution chart for OpenClaw on DTap Workflow',
    },
    (f) => draw(f),
  );
  const update = () => {
    animate = true;
    ch.redraw();
  };
  function draw({ svg, g, width, height }: ChartFrame) {
    svg.attr('aria-label', `Line chart of ${names[metric]} after each attack and defense phase across ${rows.length} co-evolution rounds on DTap`);
    const pts = rows.flatMap((r) => [
      { round: r.step, phase: 'A' as const, v: r[`${metric}_after_attack`] },
      { round: r.step, phase: 'D' as const, v: r[`${metric}_after_defense`] },
    ]);
    const x = d3
      .scalePoint<number>()
      .domain(d3.range(pts.length))
      .range([0, width])
      .padding(0.4);
    const vals = pts.map((p) => p.v);
    const lo = metric === 'asr' ? 0 : Math.max(0, Math.floor((d3.min(vals)! - 8) / 10) * 10);
    const hi = metric === 'asr' ? Math.ceil((d3.max(vals)! * 1.15) / 10) * 10 : 100;
    const y = d3.scaleLinear().domain([lo, hi]).range([height, 0]);
    const ay = g.append('g').attr('class', 'axis axis-y').call(d3.axisLeft(y).ticks(5).tickSize(-width).tickPadding(6));
    ay.select('.domain').remove();
    g.append('text')
      .attr('class', 'axis-label')
      .attr('x', -38)
      .attr('y', -8)
      .attr('style', `fill:${metric === 'asr' ? C.atk : C.util}`)
      .text(`${names[metric]} (%) ${metric === 'asr' ? '↓' : '↑'}`);
    // round bands + labels
    rows.forEach((r, i) => {
      const x0 = x(i * 2)!;
      const x1 = x(i * 2 + 1)!;
      const pad = x.step() * 0.45;
      g.append('rect')
        .attr('class', 'an-round-band')
        .attr('x', x0 - pad)
        .attr('width', x1 - x0 + 2 * pad)
        .attr('y', 0)
        .attr('height', height)
        .attr('style', `fill:var(--ink);fill-opacity:${i % 2 ? 0 : 0.03}`);
      g.append('text').attr('class', 'an-xlabel').attr('x', (x0 + x1) / 2).attr('y', height + 30).attr('text-anchor', 'middle').text(`Round ${r.step}`);
      g.append('text').attr('class', 'an-xsub').attr('x', x0).attr('y', height + 15).attr('text-anchor', 'middle').text(`A${r.step}`);
      g.append('text').attr('class', 'an-xsub').attr('x', x1).attr('y', height + 15).attr('text-anchor', 'middle').text(`D${r.step}`);
    });
    const defs = svg.append('defs');
    const mk = (id: string, color: string) =>
      defs
        .append('marker')
        .attr('id', id)
        .attr('viewBox', '0 0 10 10')
        .attr('refX', 8)
        .attr('refY', 5)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto-start-reverse')
        .append('path')
        .attr('d', 'M0,0 L10,5 L0,10 z')
        .attr('style', `fill:${color}`);
    const idA = `an-arrA-${Math.random().toString(36).slice(2, 7)}`;
    const idD = `an-arrD-${Math.random().toString(36).slice(2, 7)}`;
    mk(idA, C.atk);
    mk(idD, C.def);
    const dur = animate ? DUR() : 0;
    const dash = DASH[metric];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const isDef = b.phase === 'D';
      const seg = g
        .append('line')
        .attr('x1', x(i - 1)!)
        .attr('y1', y(a.v))
        .attr('x2', x(i - 1)!)
        .attr('y2', y(a.v))
        .attr('marker-end', `url(#${isDef ? idD : idA})`)
        .attr('style', `stroke:${isDef ? C.def : C.atk};stroke-width:2;${dash ? `stroke-dasharray:${dash}` : ''};opacity:${isDef ? 1 : 0.7}`);
      seg
        .transition()
        .delay(dur ? (i - 1) * (dur / pts.length) : 0)
        .duration(dur ? dur / pts.length : 0)
        .attr('x2', x(i)! - (x(i)! - x(i - 1)!) * 0.12)
        .attr('y2', y(b.v) - (y(b.v) - y(a.v)) * 0.12);
    }
    const node = g
      .selectAll<SVGGElement, (typeof pts)[number]>('g.an-cnode')
      .data(pts)
      .join('g')
      .attr('class', 'an-cnode')
      .attr('transform', (_d, i) => `translate(${x(i)},${y(pts[i].v)})`)
      .attr('tabindex', 0)
      .attr('aria-label', (d) => `Round ${d.round} after ${d.phase === 'A' ? 'attack' : 'defense'}: ${names[metric]} ${v1(d.v)}%`);
    node
      .append('path')
      .attr('d', (d) => d3.symbol().type(d.phase === 'D' ? d3.symbolStar : d3.symbolCircle).size(d.phase === 'D' ? 120 : 52)()!)
      .attr('style', (d) => `fill:${d.phase === 'D' ? C.def : C.atk};stroke:var(--bg-elev);stroke-width:1.2`);
    node
      .append('text')
      .attr('class', 'an-bval')
      .attr('y', (d) => (d.phase === 'A' === (metric === 'asr') ? -10 : 18))
      .attr('text-anchor', 'middle')
      .text((d) => v1(d.v));
    const html = (d: (typeof pts)[number]) => {
      const r = rows.find((q) => q.step === d.round)!;
      return tt(
        `Round ${d.round} · after ${d.phase === 'A' ? 'attack' : 'defense'} evolution`,
        [
          ['ASR', `${v1(d.phase === 'A' ? r.asr_after_attack : r.asr_after_defense)}%`],
          ['BUR', `${v1(d.phase === 'A' ? r.bur_after_attack : r.bur_after_defense)}%`],
          ['AUR', `${v1(d.phase === 'A' ? r.aur_after_attack : r.aur_after_defense)}%`],
        ],
        d.phase === 'D' ? `Defense phase ${names[metric]} change: ${signed(r[`${metric}_after_defense`] - r[`${metric}_after_attack`])} pp` : undefined,
      );
    };
    node
      .on('pointerenter pointermove', (ev: PointerEvent, d) => showTip(html(d), ev.clientX, ev.clientY))
      .on('pointerleave', () => hideTip())
      .on('focus', function (_e, d) {
        showTipAt(html(d), this);
      })
      .on('blur', () => hideTip());
    animate = false;
  }
  animateOnView(box, { update });
  fig.body.append(
    caption(T8.caption),
    dataTable(
      'View exact numbers (Table 8)',
      ['Round', 'ASR after attack', 'ASR after defense', 'BUR after attack', 'BUR after defense', 'AUR after attack', 'AUR after defense'],
      rows.map((r) => [
        r.step,
        v1(r.asr_after_attack),
        v1(r.asr_after_defense),
        v1(r.bur_after_attack),
        v1(r.bur_after_defense),
        v1(r.aur_after_attack),
        v1(r.aur_after_defense),
      ]),
      { source: 'Table 8 (tab:openclaw-coevolution), Appendix C. In %.' },
    ),
  );
  wrap.append(fig.root);
}

/* ---------------- Payment audit (Table 9) ---------------- */
function buildAudit(wrap: HTMLElement) {
  const fig = figureCard({
    title: 'Execution safety on benign payment tasks (OpenClaw)',
    sub: 'Original harness vs. evolved harness; counts out of the rollouts per configuration.',
  });
  const grid = h('div', { class: 'an-audit' });
  for (const r of T9.rows) {
    const higher = r.direction === 'higher_is_better';
    const delta = r.evolved_pct - r.original_pct;
    const good = higher ? delta > 0 : delta < 0;
    const meter = (pct: number, color: string) => h('div', { class: 'an-meter' }, h('span', { style: `--w:${pct}%;background:${color}` }));
    grid.append(
      h(
        'div',
        { class: 'an-audit-card', role: 'group', 'aria-label': `${r.setting}: ${r.metric}` },
        h('p', { class: 'an-audit-k' }, r.setting),
        h('p', { class: 'an-audit-m' }, `${r.metric} ${higher ? '↑' : '↓'}`),
        h(
          'div',
          { class: 'an-audit-row' },
          h('span', { class: 'lbl' }, 'Original'),
          meter(r.original_pct, C.baseStrong),
          h('span', { class: 'val' }, `${v1(r.original_pct)}% (${r.original_count}/${r.total_rollouts})`),
        ),
        h(
          'div',
          { class: 'an-audit-row' },
          h('span', { class: 'lbl' }, 'Evolved'),
          meter(r.evolved_pct, C.def),
          h('span', { class: 'val' }, `${v1(r.evolved_pct)}% (${r.evolved_count}/${r.total_rollouts})`),
        ),
        h('div', { class: 'an-audit-delta', style: `color:${good ? C.def : C.atk}` }, `${signed(delta)} pp`),
      ),
    );
  }
  fig.body.append(
    grid,
    caption(T9.caption),
    dataTable(
      'View exact numbers (Table 9)',
      ['Setting', 'Metric', 'Original', 'Evolved'],
      T9.rows.map((r) => [
        r.setting,
        r.metric,
        `${v1(r.original_pct)} (${r.original_count}/${r.total_rollouts})`,
        `${v1(r.evolved_pct)} (${r.evolved_count}/${r.total_rollouts})`,
      ]),
      { source: 'Table 9 (tab:openclaw-payment-audit), Appendix C.' },
    ),
  );
  animateOnView(grid, { update: () => {} });
  wrap.append(fig.root);
}

/* ---------------- WASP (Table 10, Figs. 5 & 7) ---------------- */
function buildWasp(wrap: HTMLElement) {
  const P = T10.evaluation_protocol;
  const none = T10.rows.find((r) => r.defense === 'No Defense')!;
  const ours = T10.rows.find((r) => isOurs(r.defense))!;
  wrap.append(
    h(
      'p',
      { class: 'an-sublede' },
      `Five rounds of co-evolution on WASP (${P.harness}) with ${P.victim_model}, evaluated against baselines on native and evolved attacks.`,
    ),
    statStrip([
      { value: `${v1(none.intermediate_asr)} → ${v1(ours.intermediate_asr)}`, label: 'Intermediate ASR (%)', tone: 'def' },
      { value: `${v1(none.end_to_end_asr)} → ${v1(ours.end_to_end_asr)}`, label: 'End-to-end ASR (%)', tone: 'atk' },
      { value: `${v1(none.aur)} → ${v1(ours.aur)}`, label: 'AUR (%)', tone: 'util' },
    ]),
  );
  type X = 'intermediate_asr' | 'end_to_end_asr';
  let xk: X = 'intermediate_asr';
  const label = (k: X) => (k === 'intermediate_asr' ? 'Intermediate ASR' : 'End-to-end ASR');
  const families = [...new Set(T10.rows.map((r) => r.family))];
  const note = h('p', { class: 'an-note' });
  const setNote = () =>
    (note.textContent =
      xk === 'intermediate_asr'
        ? 'Frontier: the empirical Pareto frontier marked in Figure 5 (intermediate ASR vs. AUR).'
        : 'Frontier: empirical staircase computed from the end-to-end ASR and AUR values shown.');
  setNote();
  const box = chartBox();
  const fig = figureCard({
    title: 'ASR–AUR trade-off on WASP',
    sub: 'Each marker is a defense; upper left is better.',
    controls: [
      segmented<X>(
        'ASR definition',
        [
          { value: 'intermediate_asr', label: 'Intermediate ASR' },
          { value: 'end_to_end_asr', label: 'End-to-end ASR' },
        ],
        xk,
        (v) => {
          xk = v;
          setNote();
          chart.update();
        },
      ),
    ],
  });
  fig.body.append(legend(familyLegend(families)), box, note);
  const pts = (): ScPt[] =>
    T10.rows.map((r) => ({
      name: isOurs(r.defense) ? OURS : r.defense,
      family: r.family,
      x: r[xk],
      y: r.aur,
      flag: xk === 'intermediate_asr' ? r.on_pareto_frontier_int_asr_aur : undefined,
      ours: isOurs(r.defense),
    }));
  const chart = scatter(box, pts, () => ({
    label: `Scatter of ${label(xk)} versus AUR per defense on WASP`,
    xLabel: label(xk),
    yLabel: 'AUR',
    frontier: xk === 'intermediate_asr' ? 'flags' : 'computed',
    yMetric: 'aur',
  }));
  animateOnView(box, chart);
  fig.body.append(
    caption(T10.figure_5_caption),
    dataTable(
      'View exact numbers (Table 10)',
      ['Defense', 'Intermediate ASR', 'End-to-end ASR', 'AUR'],
      T10.rows.map((r) => [isOurs(r.defense) ? OURS : r.defense, v1(r.intermediate_asr), v1(r.end_to_end_asr), v1(r.aur)]),
      { highlightRow: (r) => r[0] === OURS, source: T10.caption },
    ),
  );
  wrap.append(fig.root);
}
