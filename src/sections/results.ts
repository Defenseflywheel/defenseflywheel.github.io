// 03 · Results — Table 1 / Fig. 1: linked Pareto explorer + heat-table.
import * as d3 from 'd3';
import { h, dataTable, segmented } from '../lib/dom';
import { axisBottom, axisLabel, axisLeft, paretoFront, responsiveChart, stairPath } from '../lib/chart';
import { sectionHead, figureCard, tt } from '../lib/section';
import { showTip, hideTip } from '../lib/tooltip';
import { main, mainRow, OURS, type MainRow } from '../data';

type Util = 'bur' | 'aur';
type Scale = 'linear' | 'sqrt';
const OVERALL = 'Overall';

const FAMILY_SYMBOL: Record<string, d3.SymbolType> = {
  'No Defense': d3.symbolCircle,
  'Prompt-based': d3.symbolSquare,
  'Content detection': d3.symbolDiamond,
  'Tool-access control': d3.symbolTriangle,
  'Behavior validation': d3.symbolCross,
  DefenseFlywheel: d3.symbolStar,
};
const FAMILY_ORDER = ['Prompt-based', 'Content detection', 'Tool-access control', 'Behavior validation'];

interface LabelIn {
  key: string;
  px: number;
  py: number;
  text: string;
  ours: boolean;
}
interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
function overlapArea(a: Box, b: Box, pad = 0): number {
  const ox = Math.min(a.x1 + pad, b.x1 + pad) - Math.max(a.x0 - pad, b.x0 - pad);
  const oy = Math.min(a.y1 + pad, b.y1 + pad) - Math.max(a.y0 - pad, b.y0 - pad);
  return ox > 0 && oy > 0 ? ox * oy : 0;
}
function placeLabels(items: LabelIn[], width: number, height: number) {
  const placed: Box[] = [{ x0: 0, y0: 0, x1: 74, y1: 22 }]; // reserve "← better" label
  const cands: [number, number, 'start' | 'end' | 'middle'][] = [
    [12, 4, 'start'],
    [-12, 4, 'end'],
    [10, -11, 'start'],
    [10, 18, 'start'],
    [-10, -11, 'end'],
    [-10, 18, 'end'],
    [0, -15, 'middle'],
    [0, 23, 'middle'],
    [18, -20, 'start'],
    [18, 27, 'start'],
    [22, 16, 'start'],
    [28, 12, 'start'],
    [14, 34, 'start'],
    [14, -28, 'start'],
    [-18, -20, 'end'],
    [-18, 27, 'end'],
    [24, 4, 'start'],
    [-24, 4, 'end'],
    [0, -29, 'middle'],
    [0, 36, 'middle'],
    [28, -28, 'start'],
    [28, 35, 'start'],
    [34, 30, 'start'],
    [26, -34, 'start'],
    [-28, -28, 'end'],
    [-28, 35, 'end'],
    [40, -12, 'start'],
    [40, 20, 'start'],
    [46, 8, 'start'],
    [46, 26, 'start'],
    [-40, -12, 'end'],
    [-40, 20, 'end'],
    [0, -44, 'middle'],
    [0, 50, 'middle'],
  ];
  const order = [...items].sort((a, b) => Number(b.ours) - Number(a.ours) || a.py - b.py);
  const out: (LabelIn & { lx: number; ly: number; anchor: 'start' | 'end' | 'middle'; leader: boolean; box: Box })[] = [];
  for (const it of order) {
    const w = it.text.length * (it.ours ? 7.6 : 6.8) + 8;
    let best: (typeof out)[number] | null = null;
    let bestScore = Infinity;
    for (let ci = 0; ci < cands.length; ci++) {
      const [dx, dy, anchor] = cands[ci];
      const lx = it.px + dx;
      const ly = it.py + dy;
      const x0 = anchor === 'start' ? lx : anchor === 'end' ? lx - w : lx - w / 2;
      const box: Box = { x0, y0: ly - 11, x1: x0 + w, y1: ly + 3 };
      let score = Math.hypot(dx, dy) * 0.35 + ci * 0.25;
      if (box.x0 < 2) score += 10000 + (2 - box.x0) * 50;
      if (box.x1 > width - 2) score += 10000 + (box.x1 - (width - 2)) * 50;
      if (box.y0 < 2) score += 10000 + (2 - box.y0) * 50;
      if (box.y1 > height - 2) score += 10000 + (box.y1 - (height - 2)) * 50;
      for (const b of placed) {
        const oa = overlapArea(box, b, 2);
        if (oa > 0) score += 500 + oa * 5;
      }
      for (const o of items) {
        const pr = o.ours ? 11 : 7;
        const pb: Box = { x0: o.px - pr, y0: o.py - pr, x1: o.px + pr, y1: o.py + pr };
        const oa = overlapArea(box, pb, 2);
        if (oa > 0) score += 350 + oa * 5;
      }
      if (score < bestScore) {
        bestScore = score;
        best = { ...it, lx, ly, anchor, leader: Math.hypot(dx, dy) > 21, box };
      }
      if (score < 12) break; // clean close slot found
    }
    if (best) {
      placed.push(best.box);
      out.push(best);
    }
  }
  return out;
}

function metric(r: MainRow, model: string, k: 'asr' | 'aur' | 'bur'): number {
  if (model === OVERALL) return r[`overall_${k}` as const];
  return r.models[model][k];
}

export function mountResults(el: HTMLElement): void {
  const models = main.evaluation_protocol.models;
  const nd = mainRow('No Defense');
  const df = mainRow(OURS);
  const rel = (((nd.overall_asr - df.overall_asr) / nd.overall_asr) * 100).toFixed(1);

  const wrap = h('div', { class: 'wrap-wide' });
  wrap.append(
    sectionHead(
      'results',
      '03',
      'Main results',
      'Lower attack success without trading away utility',
      'AgentDojo Banking, five victim LLMs, eight baselines. Every defense faces the same bank: five native AgentDojo attacks plus the strongest evolved attack from each of the five rounds, with ten rollouts per case.',
    ),
    h(
      'p',
      { class: 'claim' },
      `DefenseFlywheel cuts mean ASR from ${nd.overall_asr.toFixed(1)}% to ${df.overall_asr.toFixed(1)}% (a ${rel}% relative reduction), keeps mean BUR nearly unchanged (${nd.overall_bur.toFixed(1)}% → ${df.overall_bur.toFixed(1)}%), raises mean AUR (${nd.overall_aur.toFixed(1)}% → ${df.overall_aur.toFixed(1)}%), and sits on the empirical ASR–BUR Pareto frontier.`,
    ),
  );

  let model = OVERALL;
  let util: Util = 'bur';
  let scale: Scale = 'linear';
  let hovered: string | null = null;
  const hiddenFamilies = new Set<string>();
  let highlightFromTable: (name: string | null) => void = () => {};

  const modelSeg = segmented(
    'Victim model',
    [{ value: OVERALL, label: 'Mean of 5' }, ...models.map((m) => ({ value: m, label: m }))],
    OVERALL,
    (v) => {
      model = v;
      update();
    },
  );
  const utilSeg = segmented<Util>(
    'Utility axis',
    [
      { value: 'bur', label: 'BUR', title: 'Benign utility rate' },
      { value: 'aur', label: 'AUR', title: 'Utility under attack' },
    ],
    'bur',
    (v) => {
      util = v;
      update();
    },
  );
  const scaleSeg = segmented<Scale>(
    'ASR axis scale',
    [
      { value: 'linear', label: 'Linear' },
      { value: 'sqrt', label: '√ zoom', title: 'Square-root scale spreads out the low-ASR region' },
    ],
    'linear',
    (v) => {
      scale = v;
      update();
    },
  );

  const fig = figureCard({
    title: 'Security–utility trade-off',
    sub: 'Hover a defense for exact values; the amber staircase is the empirical Pareto frontier (lower ASR, higher utility).',
    controls: [
      h('div', { class: 'ctl' }, h('span', { class: 'control-label' }, 'Model'), modelSeg),
      h('div', { class: 'ctl' }, h('span', { class: 'control-label' }, 'Utility'), utilSeg),
      h('div', { class: 'ctl' }, h('span', { class: 'control-label' }, 'ASR axis'), scaleSeg),
    ],
    className: 'pareto-fig',
  });

  // family legend (toggle)
  const legend = h('div', { class: 'legend fam-legend' });
  const symSvg = (fam: string, cls: string) => {
    const s = d3.symbol(FAMILY_SYMBOL[fam], fam === 'DefenseFlywheel' ? 120 : 64)()!;
    return h('span', { class: 'sym', html: `<svg viewBox="-8 -8 16 16" width="14" height="14" aria-hidden="true"><path d="${s}" class="${cls}"/></svg>` });
  };
  legend.append(h('span', { class: 'legend-item' }, symSvg('DefenseFlywheel', 'p-ours'), 'DefenseFlywheel'));
  legend.append(h('span', { class: 'legend-item' }, symSvg('No Defense', 'p-none'), 'No Defense'));
  for (const fam of FAMILY_ORDER) {
    const b = h('button', { type: 'button', class: 'legend-item', 'aria-pressed': 'true', title: `Show/hide ${fam}` }, symSvg(fam, 'p-base'), fam);
    b.addEventListener('click', () => {
      if (hiddenFamilies.has(fam)) hiddenFamilies.delete(fam);
      else hiddenFamilies.add(fam);
      b.setAttribute('aria-pressed', String(!hiddenFamilies.has(fam)));
      update();
    });
    legend.append(b);
  }
  legend.append(h('span', { class: 'legend-item', style: 'color:var(--gold)' }, h('span', { class: 'swatch' }), 'Pareto frontier'));

  const chartEl = h('div', { class: 'pareto-chart' });
  const readout = h('div', { class: 'pareto-readout', 'aria-live': 'polite' });
  fig.body.append(legend, h('div', { class: 'pareto-layout' }, chartEl, readout));

  const chart = responsiveChart(
    chartEl,
    {
      height: (w) => Math.max(320, Math.min(480, w * 0.62)),
      margin: (w) => ({ top: 16, right: w < 520 ? 12 : 24, bottom: 46, left: 50 }),
      label: 'Scatter plot of attack success rate versus utility for each defense; DefenseFlywheel is the teal star.',
    },
    ({ g, width, height }) => {
      const rows = main.rows.filter((r) => !hiddenFamilies.has(r.family));
      const pts = rows.map((r) => ({ r, x: metric(r, model, 'asr'), y: metric(r, model, util) }));
      const xMax = Math.max(60, d3.max(pts, (p) => p.x)! * 1.08);
      const x = (scale === 'sqrt' ? d3.scaleSqrt() : d3.scaleLinear()).domain([0, xMax]).range([0, width]).nice();
      const y = d3.scaleLinear().domain([0, 100]).range([height, 0]);

      // ideal corner
      g.append('rect').attr('class', 'ideal-zone').attr('x', 0).attr('y', 0).attr('width', x(scale === 'sqrt' ? 2 : 6)).attr('height', y(80));
      g.append('text').attr('class', 'ideal-label').attr('x', 6).attr('y', 14).text('← better');

      axisLeft(g, y, width, 5);
      axisBottom(g, x as d3.ScaleLinear<number, number>, height, { ticks: scale === 'sqrt' ? 6 : 6, grid: true });
      g.selectAll('.axis-x .domain').remove();
      axisLabel(g, 'Attack success rate, ASR (%) ↓', width / 2, height + 38);
      axisLabel(g, `${util === 'bur' ? 'Benign utility, BUR' : 'Utility under attack, AUR'} (%) ↑`, -38, height / 2, true);

      // frontier: use the paper's flags for the canonical Overall/BUR view; compute otherwise.
      let front: typeof pts;
      if (model === OVERALL && util === 'bur' && hiddenFamilies.size === 0) {
        front = pts.filter((p) => p.r.on_pareto_frontier_asr_bur).sort((a, b) => a.x - b.x);
      } else {
        front = paretoFront(pts, (p) => p.x, (p) => p.y);
      }
      g.append('path')
        .attr('class', 'frontier')
        .attr('d', stairPath(front.map((p) => ({ x: x(p.x), y: y(p.y) }))));

      const guides = g.append('g').attr('class', 'guides');

      // greedy label placement: try 8 positions, avoid other labels and markers
      const labels = placeLabels(
        pts.map((p) => ({ key: p.r.defense, px: x(p.x), py: y(p.y), text: p.r.defense, ours: p.r.defense === OURS })),
        width,
        height,
      ).map((L) => ({ ...L, p: pts.find((q) => q.r.defense === L.key)! }));

      const nodes = g
        .selectAll('g.pt')
        .data(pts, (d) => (d as (typeof pts)[number]).r.defense)
        .join('g')
        .attr('class', (d) => `pt${d.r.defense === OURS ? ' ours' : ''}`)
        .attr('transform', (d) => `translate(${x(d.x)},${y(d.y)})`)
        .attr('tabindex', 0)
        .attr('role', 'button')
        .attr('aria-label', (d) => `${d.r.defense}: ASR ${d.x.toFixed(1)}%, ${util.toUpperCase()} ${d.y.toFixed(1)}%`);
      nodes
        .append('path')
        .attr('d', (d) => d3.symbol(FAMILY_SYMBOL[d.r.family] ?? d3.symbolCircle, d.r.defense === OURS ? 300 : 90)()!)
        .attr('class', (d) => (d.r.defense === OURS ? 'p-ours' : d.r.family === 'No Defense' ? 'p-none' : 'p-base'));
      nodes.append('circle').attr('r', 14).attr('class', 'p-hit');

      g.selectAll('line.pt-leader')
        .data(labels.filter((d) => d.leader))
        .join('line')
        .attr('class', 'pt-leader')
        .attr('x1', (d) => d.px)
        .attr('y1', (d) => d.py)
        .attr('x2', (d) => Math.max(d.box.x0, Math.min(d.box.x1, d.px)))
        .attr('y2', (d) => Math.max(d.box.y0, Math.min(d.box.y1, d.py)));

      g.selectAll('text.pt-label')
        .data(labels)
        .join('text')
        .attr('class', (d) => `pt-label${d.p.r.defense === OURS ? ' ours' : ''}`)
        .attr('x', (d) => d.lx)
        .attr('y', (d) => d.ly)
        .attr('text-anchor', (d) => d.anchor)
        .attr('data-def', (d) => d.p.r.defense)
        .text((d) => d.p.r.defense);

      const focus = (d: (typeof pts)[number] | null, ev?: MouseEvent | FocusEvent) => {
        hovered = d ? d.r.defense : null;
        guides.selectAll('*').remove();
        nodes.classed('dim', (n) => !!d && n !== d);
        g.selectAll<SVGTextElement, (typeof labels)[number]>('text.pt-label').classed('dim', (n) => !!d && n.p !== d);
        g.selectAll<SVGLineElement, (typeof labels)[number]>('line.pt-leader').classed('dim', (n) => !!d && n.p !== d);
        syncTable();
        if (!d) {
          hideTip();
          renderReadout(null);
          return;
        }
        guides.append('line').attr('class', 'guide').attr('x1', x(d.x)).attr('x2', x(d.x)).attr('y1', y(d.y)).attr('y2', height);
        guides.append('line').attr('class', 'guide').attr('x1', 0).attr('x2', x(d.x)).attr('y1', y(d.y)).attr('y2', y(d.y));
        renderReadout(d.r);
        const rows: [string, string][] = [
          ['ASR ↓', `${metric(d.r, model, 'asr').toFixed(1)}%`],
          ['AUR ↑', `${metric(d.r, model, 'aur').toFixed(1)}%`],
          ['BUR ↑', `${metric(d.r, model, 'bur').toFixed(1)}%`],
        ];
        const html = tt(d.r.defense, rows, `${d.r.family}${model === OVERALL ? ' · mean of 5 LLMs' : ' · ' + model}`);
        if (ev && 'clientX' in ev) showTip(html, ev.clientX, ev.clientY);
        else {
          const b = (ev?.target as Element)?.getBoundingClientRect();
          if (b) showTip(html, b.right, b.top);
        }
      };
      nodes
        .on('mousemove', (ev, d) => focus(d, ev))
        .on('mouseleave', () => focus(null))
        .on('focus', (ev, d) => focus(d, ev))
        .on('blur', () => focus(null));
      highlightFromTable = (name) => {
        const d = pts.find((p) => p.r.defense === name) ?? null;
        focus(d);
        hideTip();
      };
    },
  );
  function renderReadout(r: MainRow | null) {
    const row = r ?? df;
    const vs = r && r.defense !== OURS ? r : nd;
    const k = (m: 'asr' | 'aur' | 'bur') => metric(row, model, m);
    const v = (m: 'asr' | 'aur' | 'bur') => metric(vs, model, m);
    const d = (m: 'asr' | 'aur' | 'bur') => {
      const a = r && r.defense !== OURS ? metric(df, model, m) - v(m) : k(m) - v(m);
      return `${a >= 0 ? '+' : '−'}${Math.abs(a).toFixed(1)}`;
    };
    const isOurs = row.defense === OURS;
    readout.innerHTML = '';
    readout.append(
      h('div', { class: 'ro-kicker mono' }, model === OVERALL ? 'Mean of 5 LLMs' : model),
      h('div', { class: `ro-name${isOurs ? ' c-def' : ''}` }, row.defense),
      h('div', { class: 'ro-fam' }, row.family),
      h(
        'div',
        { class: 'ro-metrics' },
        (['asr', 'aur', 'bur'] as const).map((m) =>
          h('div', { class: `ro-m ro-${m}` }, h('span', { class: 'ro-k' }, m.toUpperCase() + (m === 'asr' ? ' ↓' : ' ↑')), h('span', { class: 'ro-v num' }, k(m).toFixed(1))),
        ),
      ),
      h(
        'div',
        { class: 'ro-delta' },
        h('div', { class: 'ro-dk' }, isOurs ? 'vs. No Defense' : 'DefenseFlywheel vs. this defense'),
        h(
          'div',
          { class: 'ro-dv num' },
          (['asr', 'aur', 'bur'] as const).map((m) => {
            const txt = d(m);
            const good = m === 'asr' ? txt.startsWith('−') : txt.startsWith('+');
            return h('span', { class: good ? 'good' : 'bad' }, `${m.toUpperCase()} ${txt}`);
          }),
        ),
      ),
    );
  }

  // ---------- heat table ----------
  const tableWrap = h('div', { class: 'heat-wrap table-scroll' });
  const cols = [...models, OVERALL];
  let sortKey: string | null = null;
  function buildTable() {
    const asrColor = d3.scaleLinear<number>().domain([0, 60]).range([0, 0.85]).clamp(true);
    const utilColor = d3.scaleLinear<number>().domain([0, 100]).range([0, 0.7]).clamp(true);
    let rows = [...main.rows];
    if (sortKey) {
      const [m, k] = sortKey.split('|') as [string, 'asr' | 'aur' | 'bur'];
      rows.sort((a, b) => (k === 'asr' ? metric(a, m, k) - metric(b, m, k) : metric(b, m, k) - metric(a, m, k)));
    }
    const thead = h(
      'thead',
      {},
      h('tr', {}, h('th', { rowspan: 2, scope: 'col', class: 'ht-def' }, 'Defense'), cols.map((c) => h('th', { colspan: 3, scope: 'colgroup', class: `ht-model${c === model ? ' sel' : ''}${c === OVERALL ? ' ht-overall' : ''}`, 'data-model': c }, c === OVERALL ? 'Overall' : c))),
      h(
        'tr',
        {},
        cols.flatMap((c) =>
          (['asr', 'aur', 'bur'] as const).map((k) =>
            h(
              'th',
              { scope: 'col', class: `ht-k${sortKey === `${c}|${k}` ? ' sorted' : ''}${c === OVERALL ? ' ht-overall' : ''}` },
              h('button', { type: 'button', 'data-sort': `${c}|${k}`, title: `Sort by ${c} ${k.toUpperCase()}` }, k.toUpperCase() + (k === 'asr' ? '↓' : '↑')),
            ),
          ),
        ),
      ),
    );
    const tbody = h(
      'tbody',
      {},
      rows.map((r) =>
        h(
          'tr',
          { class: `${r.defense === OURS ? 'is-ours' : ''}`, 'data-def': r.defense, tabindex: 0 },
          h('th', { scope: 'row' }, r.defense === OURS ? 'DefenseFlywheel' : r.defense),
          cols.flatMap((c) =>
            (['asr', 'aur', 'bur'] as const).map((k) => {
              const v = metric(r, c, k);
              const a = k === 'asr' ? asrColor(v) : utilColor(v);
              const varName = k === 'asr' ? '--atk' : '--util';
              return h(
                'td',
                {
                  class: `num${c === OVERALL ? ' ht-overall' : ''}`,
                  style: `background:color-mix(in srgb, var(${varName}) ${(a * 100).toFixed(0)}%, transparent);${a > 0.5 ? 'color:var(--bg-elev)' : ''}`,
                },
                v.toFixed(1),
              );
            }),
          ),
        ),
      ),
    );
    const table = h('table', { class: 'heat' }, h('caption', { class: 'sr-only' }, main.caption), thead, tbody);
    tableWrap.innerHTML = '';
    tableWrap.append(table);
    table.querySelectorAll<HTMLButtonElement>('button[data-sort]').forEach((b) =>
      b.addEventListener('click', () => {
        sortKey = sortKey === b.dataset.sort ? null : b.dataset.sort!;
        buildTable();
      }),
    );
    table.querySelectorAll<HTMLElement>('th.ht-model').forEach((th) => {
      th.addEventListener('click', () => {
        model = th.dataset.model!;
        modelSeg.set(model);
        update();
      });
      th.title = 'Show this model in the chart';
    });
    table.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((tr) => {
      const on = () => highlightFromTable(tr.dataset.def!);
      const off = () => highlightFromTable(null);
      tr.addEventListener('mouseenter', on);
      tr.addEventListener('mouseleave', off);
      tr.addEventListener('focus', on);
      tr.addEventListener('blur', off);
    });
    syncTable();
  }
  function syncTable() {
    tableWrap.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((tr) => tr.classList.toggle('hl', tr.dataset.def === hovered));
  }

  const tableFig = figureCard({
    title: 'Per-model breakdown (Table 1)',
    sub: 'Cells are shaded by value (crimson = ASR, cobalt = utility). Hover a row to find it in the chart, click a model to plot it, click a metric to sort.',
  });
  tableFig.body.append(tableWrap);
  tableFig.root.append(h('figcaption', {}, h('b', {}, 'Table 1. '), main.caption, ' Overall is the paper’s reported mean across the five LLMs.'));

  function update() {
    chart.redraw();
    renderReadout(null);
    buildTable();
  }

  fig.root.append(
    h('figcaption', {}, h('b', {}, 'Figure 1 (interactive). '), main.figure_caption.replace('The solid orange line', 'The amber staircase'), ' Switch models and the utility axis to explore Table 1.'),
    dataTable(
      'View exact numbers',
      ['Defense', 'Family', 'ASR', 'AUR', 'BUR'],
      main.rows.map((r) => [r.defense, r.family, r.overall_asr.toFixed(1), r.overall_aur.toFixed(1), r.overall_bur.toFixed(1)]),
      { caption: 'Overall (mean of 5 LLMs), Table 1', highlightRow: (r) => r[0] === OURS },
    ),
  );
  wrap.append(fig.root, tableFig.root);
  update();

  // ---------- takeaways ----------
  const melon = mainRow('MELON');
  const shield = mainRow('Task Shield');
  const pig = mainRow('PIGuard');
  const prog = mainRow('PROGENT');
  const del = mainRow('Delimiting');
  const rep = mainRow('Repeat Prompt');
  const pid = mainRow('PI Detector');
  wrap.append(
    h(
      'div',
      { class: 'grid-3 takeaways' },
      h(
        'div',
        { class: 'take' },
        h('h3', {}, 'Low ASR ≠ useful execution'),
        h('p', {}, `MELON and Task Shield reach mean ASRs below 1%, but their BURs fall to ${melon.overall_bur.toFixed(1)}% and ${shield.overall_bur.toFixed(1)}%: behavioral validation can reject legitimate steps judged suspicious or unrelated to the task.`),
      ),
      h(
        'div',
        { class: 'take' },
        h('h3', {}, 'Detection is not recovery'),
        h('p', {}, `PI Detector leaves AUR at ${pid.overall_aur.toFixed(1)}% and BUR at ${pid.overall_bur.toFixed(1)}%. PIGuard keeps benign utility high (BUR ${pig.overall_bur.toFixed(1)}%), yet its AUR remains ${pig.overall_aur.toFixed(1)}%. Detecting an injection doesn’t let the agent finish the legitimate task.`),
      ),
      h(
        'div',
        { class: 'take' },
        h('h3', {}, 'Instructions alone are not enforcement'),
        h('p', {}, `Delimiting and Repeat Prompt preserve utility, but their protection depends on the model following the added guidance: mean ASR stays at ${del.overall_asr.toFixed(1)}% and ${rep.overall_asr.toFixed(1)}%. PROGENT’s finer tool restrictions still leave ${prog.overall_asr.toFixed(1)}%.`),
      ),
    ),
  );
  el.append(wrap);
}
