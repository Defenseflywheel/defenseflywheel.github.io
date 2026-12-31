// 02 · Core results — Table 1 / Fig. 1 Pareto explorer + Fig. 3 co-evolution viewer.
import * as d3 from 'd3';
import { h, segmented } from '../lib/dom';
import { axisLabel, axisLeft, paretoFront, responsiveChart } from '../lib/chart';
import {
  animDur,
  buildFamilyLegend,
  computeScatterDomains,
  drawHoverGuides,
  familyGlyphSvg,
  getFamilyStyle,
  markerPath,
  nextUid,
  placeFrontierBadge,
  placeScatterLabels,
  plotMarkerRadius,
  readableTicks,
  renderParetoFrontier,
  renderPlotBackdrop,
} from '../lib/pareto';
import { sectionHead, figureCard, tt } from '../lib/section';
import { showTip, hideTip } from '../lib/tooltip';
import { main, mainRow, OURS, type MainRow } from '../data';
import { buildCoevolutionBlock } from './coevolution';

type Util = 'bur' | 'aur';
type Scale = 'linear' | 'sqrt';
const OVERALL = 'Overall';

function metric(r: MainRow, model: string, k: 'asr' | 'aur' | 'bur'): number {
  if (model === OVERALL) return r[`overall_${k}` as const];
  return r.models[model][k];
}

export function mountResults(el: HTMLElement): void {
  const models = main.evaluation_protocol.models;
  const nd = mainRow('No Defense');
  const df = mainRow(OURS);

  const wrap = h('div', { class: 'wrap-wide' });
  wrap.append(
    sectionHead(
      'results',
      '02',
      'Core results',
      'Stronger defense without trading away utility',
      'AgentDojo Banking across five victim LLMs and eight baselines, evaluated on both native and evolved attacks.',
    ),
  );

  let model = OVERALL;
  let util: Util = 'bur';
  let scale: Scale = 'linear';
  let hovered: string | null = null;
  let hoveredFamily: string | null = null;
  const hiddenFamilies = new Set<string>();
  let prevPos = new Map<string, [number, number]>();
  let animateNext = false;
  let highlightFromTable: (name: string | null) => void = () => {};
  let highlightFamily: (fam: string | null) => void = () => {};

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
    sub: 'Hover any defense for details; click a family pill to filter.',
    controls: [
      h('div', { class: 'ctl' }, h('span', { class: 'control-label' }, 'Model'), modelSeg),
      h('div', { class: 'ctl' }, h('span', { class: 'control-label' }, 'Utility'), utilSeg),
      h('div', { class: 'ctl' }, h('span', { class: 'control-label' }, 'ASR axis'), scaleSeg),
    ],
    className: 'pareto-fig',
  });

  // interactive family pill legend
  const allFamilies = [...new Set(main.rows.map((r) => r.family))];
  const legend = buildFamilyLegend({
    families: allFamilies,
    hidden: hiddenFamilies,
    onToggle: () => update(),
    onHover: (fam) => {
      hoveredFamily = fam;
      highlightFamily(fam);
    },
  });

  const chartEl = h('div', { class: 'pareto-chart pareto-surface' });
  const readout = h('div', { class: 'pareto-readout', 'aria-live': 'polite' });
  fig.body.append(legend, h('div', { class: 'pareto-layout' }, chartEl, readout));

  const chart = responsiveChart(
    chartEl,
    {
      height: (w) => Math.max(330, Math.min(480, w * 0.62)),
      margin: (w) => ({ top: 28, right: w < 520 ? 14 : 24, bottom: 48, left: 52 }),
      label: 'Scatter plot of attack success rate versus utility for each defense; DefenseFlywheel is the teal star.',
    },
    ({ svg, g, width, height }) => {
      const defs = svg.append('defs');
      const uid = nextUid();
      const rows = main.rows.filter((r) => !hiddenFamilies.has(r.family));
      const pts = rows.map((r) => ({ r, x: metric(r, model, 'asr'), y: metric(r, model, util) }));
      const padL = 18;
      const padR = 18;
      const padT = 18;
      const padB = 14;
      const { xDomain, yDomain } = computeScatterDomains(pts);
      const x = (scale === 'sqrt' ? d3.scaleSqrt() : d3.scaleLinear()).domain(xDomain).range([padL, width - padR]);
      const y = d3.scaleLinear().domain(yDomain).range([height - padB, padT]);
      const dur = animateNext ? animDur() : 0;

      // 1. Backdrop (soft radial ideal-corner glow, subtle frame, 0% rule, top-margin ↖ Better pill)
      renderPlotBackdrop({ defs, uid, g, width, height, xZeroPx: x(0), betterLabel: '↖ Better' });

      // 2. Axes & soft gridlines
      axisLeft(g, y, width, 5);
      const xTicks = readableTicks(x, width < 420 ? 5 : 7, 36);
      const axX = g
        .append('g')
        .attr('class', 'axis axis-x')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x).tickValues(xTicks).tickSize(-height).tickPadding(8));
      axX.select('.domain').remove();
      axisLabel(g, 'Attack success rate, ASR (%) ↓', width / 2, height + 39);
      axisLabel(g, `${util === 'bur' ? 'Benign utility, BUR' : 'Utility under attack, AUR'} (%) ↑`, -40, height / 2, true);

      // 3. Empirical Pareto frontier envelope (use paper flags for canonical Overall/BUR view; compute otherwise)
      let front: typeof pts;
      if (model === OVERALL && util === 'bur' && hiddenFamilies.size === 0) {
        front = pts.filter((p) => p.r.on_pareto_frontier_asr_bur).sort((a, b) => a.x - b.x || b.y - a.y);
      } else {
        front = paretoFront(pts, (p) => p.x, (p) => p.y);
      }
      const frontSet = new Set(front);
      const { segments } = renderParetoFrontier({
        defs,
        uid,
        g,
        frontPts: front.map((p) => ({ x: x(p.x), y: y(p.y) })),
        width,
        height,
        animateDur: dur,
      });

      // 4. Hover guide layer
      const guides = g.append('g').attr('class', 'guides');

      // 5. Collision-avoiding labels (computed before rendering leaders/markers/badge)
      const placed = placeScatterLabels(
        pts.map((p) => ({
          key: p.r.defense,
          px: x(p.x),
          py: y(p.y),
          text: p.r.defense,
          ours: p.r.defense === OURS,
          onFront: frontSet.has(p),
          isNone: p.r.family === 'No Defense',
        })),
        width,
        height,
        segments,
      );
      const labels = placed.labels.map((L) => ({ ...L, p: pts.find((q) => q.r.defense === L.key)! }));

      const leaderG = g.append('g').attr('class', 'res-leaders');
      if (dur) leaderG.attr('opacity', 0).transition().delay(dur * 0.72).duration(200).attr('opacity', 1);
      const leaderSel = leaderG
        .selectAll<SVGLineElement, (typeof labels)[number]>('line.pt-leader')
        .data(labels.filter((d) => d.leader))
        .join('line')
        .attr('class', 'pt-leader')
        .attr('x1', (d) => d.px)
        .attr('y1', (d) => d.py)
        .attr('x2', (d) => Math.max(d.box.x0, Math.min(d.box.x1, d.px)))
        .attr('y2', (d) => Math.max(d.box.y0, Math.min(d.box.y1, d.py)));

      // 6. Data markers (z-ordered: No Defense -> dominated -> frontier -> DefenseFlywheel on top)
      const zRank = (p: (typeof pts)[number]) =>
        p.r.defense === OURS ? 3 : frontSet.has(p) ? 2 : p.r.family === 'No Defense' ? 0 : 1;
      const orderedPts = [...pts].sort((a, b) => zRank(a) - zRank(b));

      const nodes = g
        .append('g')
        .selectAll<SVGGElement, (typeof pts)[number]>('g.pt')
        .data(orderedPts, (d) => d.r.defense)
        .join('g')
        .attr('class', (d) => `pt${d.r.defense === OURS ? ' ours' : ''}${frontSet.has(d) ? ' is-front' : ''}`)
        .attr('transform', (d) => {
          const p = dur ? prevPos.get(d.r.defense) : undefined;
          return `translate(${p ? p[0] : x(d.x)},${p ? p[1] : y(d.y)})`;
        })
        .attr('tabindex', 0)
        .attr('role', 'button')
        .attr('aria-label', (d) => `${d.r.defense} (${d.r.family}): ASR ${d.x.toFixed(1)}%, ${util.toUpperCase()} ${d.y.toFixed(1)}%`);

      nodes.each(function (d) {
        const el = d3.select(this);
        const isOurs = d.r.defense === OURS;
        const onFront = frontSet.has(d);
        const st = getFamilyStyle(d.r.family);
        const r = plotMarkerRadius(st.shape, isOurs);

        if (isOurs) {
          el.append('circle').attr('class', 'pt-halo-ours').attr('r', 17.5);
          el.append('circle').attr('class', 'pt-halo-ours-ring').attr('r', 13.5);
        } else if (onFront) {
          el.append('circle').attr('class', 'pt-halo-front').attr('r', 10.6);
        }

        const symG = el.append('g').attr('class', 'pt-sym');
        symG
          .append('path')
          .attr('d', markerPath(st.shape, r))
          .attr(
            'style',
            st.hollow
              ? `fill:var(--bg-elev);stroke:${st.color};stroke-width:2.4`
              : `fill:${st.color};stroke:var(--bg-elev);stroke-width:${isOurs ? 2 : 1.7}`,
          );
        if (st.hollow) {
          symG.append('circle').attr('r', 1.8).attr('style', `fill:${st.color}`);
        }
        el.append('circle').attr('r', 15).attr('class', 'p-hit');
      });

      if (dur) {
        nodes
          .filter((d) => prevPos.has(d.r.defense))
          .transition()
          .duration(dur)
          .ease(d3.easeCubicInOut)
          .attr('transform', (d) => `translate(${x(d.x)},${y(d.y)})`);
        nodes
          .filter((d) => !prevPos.has(d.r.defense))
          .attr('opacity', 0)
          .transition()
          .duration(260)
          .attr('opacity', 1);
      }

      // 7. Labels
      const labelG = g.append('g').attr('class', 'res-labels');
      if (dur) labelG.attr('opacity', 0).transition().delay(dur * 0.72).duration(200).attr('opacity', 1);
      const textSel = labelG
        .selectAll<SVGTextElement, (typeof labels)[number]>('text.pt-label')
        .data(labels)
        .join('text')
        .attr('class', (d) => `pt-label${d.p.r.defense === OURS ? ' ours' : ''}${frontSet.has(d.p) ? ' is-front' : ''}`)
        .attr('x', (d) => d.lx)
        .attr('y', (d) => d.ly)
        .attr('text-anchor', (d) => d.anchor)
        .attr('data-def', (d) => d.p.r.defense)
        .text((d) => d.p.r.defense);

      // 8. Inline "Pareto frontier" badge in clear open span
      placeFrontierBadge({ g, segments, width, height, avoid: placed.occupied, delay: dur ? dur * 0.75 : 0 });

      const applyDim = () => {
        const dimPoint = (p: (typeof pts)[number]) => {
          if (hovered) return p.r.defense !== hovered;
          if (hoveredFamily) return p.r.family !== hoveredFamily;
          return false;
        };
        nodes.classed('dim', (n) => dimPoint(n));
        textSel.classed('dim', (n) => dimPoint(n.p));
        leaderSel.classed('dim', (n) => dimPoint(n.p));
      };

      const focus = (d: (typeof pts)[number] | null, ev?: MouseEvent | FocusEvent) => {
        hovered = d ? d.r.defense : null;
        guides.selectAll('*').remove();
        applyDim();
        syncTable();
        if (!d) {
          hideTip();
          renderReadout(null);
          return;
        }
        drawHoverGuides({
          guides,
          px: x(d.x),
          py: y(d.y),
          width,
          height,
          xVal: `${d.x.toFixed(1)}%`,
          yVal: `${d.y.toFixed(1)}%`,
        });
        renderReadout(d.r);
        const rowsTT: [string, string][] = [
          ['ASR ↓', `${metric(d.r, model, 'asr').toFixed(1)}%`],
          ['AUR ↑', `${metric(d.r, model, 'aur').toFixed(1)}%`],
          ['BUR ↑', `${metric(d.r, model, 'bur').toFixed(1)}%`],
        ];
        const note = `${d.r.family}${frontSet.has(d) ? ' · on Pareto frontier' : ''}${model === OVERALL ? ' · mean of 5 LLMs' : ' · ' + model}`;
        const html = tt(d.r.defense, rowsTT, note);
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
      highlightFamily = () => applyDim();
      applyDim();
      prevPos = new Map(pts.map((p) => [p.r.defense, [x(p.x), y(p.y)]]));
      animateNext = false;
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
      h('div', { class: 'ro-fam-row' }, familyGlyphSvg(row.family, 14), h('span', { class: 'ro-fam' }, row.family)),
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
    sub: 'Hover a row to highlight it in the chart above, click a model header to plot it, or click a metric to sort.',
  });
  tableFig.body.append(tableWrap);
  tableFig.root.append(h('figcaption', {}, h('b', {}, 'Table 1. '), main.caption));
  const tableDeepDive = h(
    'details',
    { class: 'deep-dive' },
    h('summary', {}, 'Full per-model breakdown (Table 1 · 5 LLMs × 10 defenses)'),
    h('div', { class: 'deep-dive-body' }, tableFig.root),
  );

  function update(animate = true) {
    animateNext = animate;
    chart.redraw();
    renderReadout(null);
    buildTable();
  }

  fig.root.append(
    h('figcaption', {}, 'Switch models and utility axis to compare all five LLMs.'),
  );
  wrap.append(fig.root, tableDeepDive);
  update(false);

  // ---------- takeaways ----------
  const melon = mainRow('MELON');
  const shield = mainRow('Task Shield');
  const pig = mainRow('PIGuard');
  const del = mainRow('Delimiting');
  const rep = mainRow('Repeat Prompt');
  wrap.append(
    h(
      'div',
      { class: 'grid-3 takeaways' },
      h(
        'div',
        { class: 'take' },
        h('h3', {}, 'Low ASR ≠ usable'),
        h('p', {}, `MELON & Task Shield reach <1% ASR but drop BUR to ${melon.overall_bur.toFixed(1)}% and ${shield.overall_bur.toFixed(1)}%.`),
      ),
      h(
        'div',
        { class: 'take' },
        h('h3', {}, 'Detection ≠ recovery'),
        h('p', {}, `PIGuard keeps BUR high (${pig.overall_bur.toFixed(1)}%) yet AUR stays ${pig.overall_aur.toFixed(1)}%: flagging an attack doesn’t complete the task.`),
      ),
      h(
        'div',
        { class: 'take' },
        h('h3', {}, 'Prompts ≠ enforcement'),
        h('p', {}, `Delimiting and Repeat Prompt preserve utility but leave ASR at ${del.overall_asr.toFixed(1)}% and ${rep.overall_asr.toFixed(1)}%.`),
      ),
    ),
    buildCoevolutionBlock(),
  );
  el.append(wrap);
}
