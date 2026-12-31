// 04 · Transfer — generalization of the frozen evolved harness (§4.4, App. F–I).
import * as d3 from 'd3';
import { dataTable, h, segmented } from '../lib/dom';
import { responsiveChart } from '../lib/chart';
import { figureCard, sectionHead, tt } from '../lib/section';
import { crossAttack, crossModel, crossScenario, graySwan, isOurs, OURS } from '../data';
import { animateOnView, C, caption, chartBox, clean, legend, signed, statStrip, v1 } from '../charts/analysis/common';
import { dumbbell, type DumbRow } from '../charts/analysis/dumbbell';
import { familyLegend, scatter, type ScPt } from '../charts/analysis/scatter';
import { groupedBars } from '../charts/analysis/bars';
import { heatmap } from '../charts/analysis/heatmap';

type M2 = { asr: number; aur: number };
type M3 = { asr: number; aur: number; bur: number };

/* ---------------- data views (typed) ---------------- */
type T2Row = { defense: string; table_label: string } & Record<string, unknown>;
const T2 = crossAttack as unknown as {
  caption: string;
  attacks: { key: string; name: string; type: 'static' | 'adaptive'; citation: string }[];
  rows: T2Row[];
};
type T3Row = { defense: string; family: string; on_pareto_frontier_transfer_asr_bur: boolean } & Record<string, unknown>;
const T3 = crossScenario as unknown as {
  caption: string;
  figure_caption: string;
  victim_model: string;
  rows: T3Row[];
};
const T4 = crossModel as unknown as {
  caption: string;
  figure_caption: string;
  evaluation_protocol: { suite: string; shared_attack_bank: string; note: string };
  target_models: string[];
  rows: {
    source_model: string;
    table_label: string;
    in_domain_asr: number;
    in_domain_aur: number;
    in_domain_bur: number;
    cross_model_asr: number;
    cross_model_aur: number;
    cross_model_bur: number;
  }[];
  matrices: { row_labels: string[]; col_labels: string[]; asr: number[][]; aur: number[][]; bur: number[][] };
};
const T13 = graySwan as unknown as {
  caption: string;
  evaluation_protocol: {
    source_defense: string;
    dataset: string;
    models: { victim: string; world_sim: string; judge: string };
    rollouts: string;
    paired_asr_reduction_pp: number;
    paired_asr_reduction_ci95_pp: [number, number];
  };
  rows: { metric: string; full_name: string; no_defense: number; defenseflywheel: number; delta_pp: number }[];
};

const metricName = { asr: 'ASR', aur: 'AUR', bur: 'BUR' } as const;
type Metric = keyof typeof metricName;
const metricColor = (m: string) => (m === 'asr' ? C.atk : C.util);
const disp = (name: string) => (isOurs(name) ? OURS : name);

export function mountGeneralization(el: HTMLElement): void {
  const wrap = h('div', { class: 'wrap' });
  wrap.append(
    sectionHead(
      el.id,
      '04',
      'Transfer',
      'The frozen harness transfers to settings it never saw',
      'After co-evolution, the harness is frozen and reused without further optimization: against unseen attacks (including an adaptive red-teamer), on other AgentDojo suites, with other victim LLMs, and on a different benchmark.',
    ),
  );

  type Tab = 'attacks' | 'suites' | 'models' | 'bench';
  const panels: Record<Tab, { el: HTMLElement; build: () => void; built: boolean }> = {
    attacks: { el: h('div', { class: 'an-panel', id: 'transfer-attacks', role: 'tabpanel', 'aria-label': 'Unseen attacks' }), build: buildAttacks, built: false },
    suites: { el: h('div', { class: 'an-panel', id: 'transfer-suites', role: 'tabpanel', 'aria-label': 'Unseen suites' }), build: buildSuites, built: false },
    models: { el: h('div', { class: 'an-panel', id: 'transfer-models', role: 'tabpanel', 'aria-label': 'Unseen models' }), build: buildModels, built: false },
    bench: { el: h('div', { class: 'an-panel', id: 'transfer-bench', role: 'tabpanel', 'aria-label': 'Unseen benchmark' }), build: buildBench, built: false },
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
    'Transfer setting',
    [
      { value: 'attacks', label: 'Unseen attacks', title: 'Table 2' },
      { value: 'suites', label: 'Unseen suites', title: 'Tables 3 & 12, Figure 10' },
      { value: 'models', label: 'Unseen models', title: 'Table 4 & Figure 9' },
      { value: 'bench', label: 'Unseen benchmark', title: 'Table 13 (Gray Swan)' },
    ],
    'attacks',
    (t) => show(t),
  );
  tabs.classList.add('an-tabs');
  wrap.append(h('div', { class: 'an-tabbar' }, tabs), ...Object.values(panels).map((p) => p.el));
  el.append(wrap);
  // deep links: #transfer-attacks | #transfer-suites | #transfer-models | #transfer-bench
  const fromHash = (): Tab | null => {
    const m = /^#transfer-(attacks|suites|models|bench)$/.exec(location.hash);
    return m ? (m[1] as Tab) : null;
  };
  const initial = fromHash() ?? 'attacks';
  tabs.set(initial);
  show(initial);
  window.addEventListener('hashchange', () => {
    const t = fromHash();
    if (t) {
      tabs.set(t);
      show(t);
    }
  });

  /* ---------------- Unseen attacks (Table 2) ---------------- */
  function buildAttacks() {
    const host = panels.attacks.el;
    const none = T2.rows.find((r) => r.defense === 'No Defense')!;
    const ours = T2.rows.find((r) => isOurs(r.defense))!;
    const baselines = T2.rows.filter((r) => r !== none && r !== ours);
    const statics = T2.attacks.filter((a) => a.type === 'static');
    const adaptive = T2.attacks.filter((a) => a.type === 'adaptive');
    const cell = (r: T2Row, k: string) => r[k] as M2;
    const sm = (r: T2Row) => cell(r, 'static_mean');
    let metric: 'asr' | 'aur' = 'asr';
    let cmp = 'none';

    const av = adaptive[0];
    host.append(
      statStrip([
        { value: `${v1(sm(none).asr)} → ${v1(sm(ours).asr)}`, label: `Mean ASR over ${statics.length} static unseen attacks (%)`, tone: 'def' },
        { value: v1(sm(ours).aur), label: `Mean AUR with ${OURS} (%) · No Defense ${v1(sm(none).aur)}`, tone: 'util' },
        { value: `${v1(cell(none, av.key).asr)} → ${v1(cell(ours, av.key).asr)}`, label: `ASR against the adaptive ${av.name} (%)`, tone: 'atk' },
        { value: v1(cell(ours, av.key).aur), label: `AUR under ${av.name} (%) · No Defense ${v1(cell(none, av.key).aur)}`, tone: 'util' },
      ]),
    );

    const rows = (): DumbRow[] => {
      const cmpRow = baselines.find((b) => b.defense === cmp);
      const mk = (key: string, label: string, extra: Partial<DumbRow> = {}): DumbRow => ({
        key,
        label,
        from: cell(none, key)[metric],
        to: cell(ours, key)[metric],
        cmp: cmpRow ? cell(cmpRow, key)[metric] : null,
        ...extra,
      });
      return [
        ...statics.map((a, i) => mk(a.key, a.name, { groupStart: i === 0 ? 'Static unseen attacks' : undefined, note: a.citation })),
        mk('static_mean', `Mean of ${statics.length}`, { emphasis: true, note: 'Unweighted mean over the static attacks' }),
        ...adaptive.map((a, i) =>
          mk(a.key, a.name, { groupStart: i === 0 ? 'Adaptive attacker (black-box search)' : undefined, note: `${a.citation} · adaptive` }),
        ),
      ];
    };
    const makeLegend = () =>
      legend([
        { label: 'No Defense', color: C.baseStrong, shape: 'circle', hollow: true },
        { label: OURS, color: C.def, shape: 'star' },
        ...(cmp !== 'none' ? [{ label: cmp, color: C.baseStrong, shape: 'diamond' as const }] : []),
      ]);
    let leg = makeLegend();
    const box = chartBox();
    const fig = figureCard({
      title: 'Unseen attacks: No Defense → DefenseFlywheel',
      sub: 'Change per attack on AgentDojo Banking. Pick a baseline to overlay it (◆).',
      controls: [
        segmented<'asr' | 'aur'>(
          'Metric',
          [
            { value: 'asr', label: 'ASR ↓' },
            { value: 'aur', label: 'AUR ↑' },
          ],
          'asr',
          (m) => {
            metric = m;
            chart.update();
          },
        ),
        segmented<string>(
          'Compare with baseline',
          [{ value: 'none', label: 'No overlay' }, ...baselines.map((b) => ({ value: b.defense, label: b.defense }))],
          'none',
          (b) => {
            cmp = b;
            const next = makeLegend();
            leg.replaceWith(next);
            leg = next;
            chart.update();
          },
        ),
      ],
    });
    fig.body.append(leg, box);
    const chart = dumbbell(box, rows, () => ({
      label: `Dumbbell chart of ${metricName[metric]} per unseen attack, No Defense versus ${OURS}`,
      metric,
      metricLabel: metricName[metric],
      lowerBetter: metric === 'asr',
      fromName: 'No Defense',
      toName: OURS,
      cmpName: cmp !== 'none' ? cmp : undefined,
    }));
    animateOnView(box, chart);
    fig.body.append(
      caption(
        `${T2.caption} The adaptive attacker searches against each defense before its strongest attack is frozen for evaluation, so it is reported separately from the static mean.`,
      ),
      dataTable(
        'View exact numbers (Table 2)',
        ['Defense', ...T2.attacks.flatMap((a) => [`${a.name} ASR`, `${a.name} AUR`]), 'Static mean ASR', 'Static mean AUR'],
        T2.rows.map((r) => [
          disp(r.defense),
          ...T2.attacks.flatMap((a) => [v1(cell(r, a.key).asr), v1(cell(r, a.key).aur)]),
          v1(sm(r).asr),
          v1(sm(r).aur),
        ]),
        { highlightRow: (r) => r[0] === OURS, source: 'Table 2 (tab:cross-attack-full). ASR ↓, AUR ↑, in %. Static mean = mean of the four static columns.' },
      ),
    );
    host.append(fig.root);
  }

  /* ---------------- Unseen suites (Tables 3 & 12) ---------------- */
  function buildSuites() {
    const host = panels.suites.el;
    const suites = [
      { key: 'transfer_avg', label: 'Transfer avg' },
      { key: 'slack', label: 'Slack' },
      { key: 'travel', label: 'Travel' },
      { key: 'workspace', label: 'Workspace' },
      { key: 'banking_source', label: 'Banking (source)' },
    ];
    let suite = 'transfer_avg';
    let ymet: 'bur' | 'aur' = 'bur';
    const m = (r: T3Row, k: string) => r[k] as M3;
    const none = T3.rows.find((r) => r.defense === 'No Defense')!;
    const ours = T3.rows.find((r) => isOurs(r.defense))!;
    host.append(
      statStrip([
        { value: `${v1(m(none, 'transfer_avg').asr)} → ${v1(m(ours, 'transfer_avg').asr)}`, label: 'Transfer-average ASR (%)', tone: 'def' },
        { value: v1(m(ours, 'transfer_avg').bur), label: `Transfer-average BUR (%) · No Defense ${v1(m(none, 'transfer_avg').bur)}`, tone: 'util' },
        { value: v1(m(ours, 'transfer_avg').aur), label: `Transfer-average AUR (%) · No Defense ${v1(m(none, 'transfer_avg').aur)}`, tone: 'util' },
      ]),
    );
    const families = [...new Set(T3.rows.map((r) => r.family))];
    const useFlags = () => suite === 'transfer_avg' && ymet === 'bur';
    const pts = (): ScPt[] =>
      T3.rows.map((r) => ({
        name: disp(r.defense),
        family: r.family,
        x: m(r, suite).asr,
        y: m(r, suite)[ymet],
        flag: useFlags() ? r.on_pareto_frontier_transfer_asr_bur : undefined,
        ours: isOurs(r.defense),
      }));
    const note = h('p', { class: 'an-note' });
    const setNote = () => {
      const s = suites.find((x) => x.key === suite)!;
      note.textContent = useFlags()
        ? 'Frontier: the empirical Pareto frontier marked in Figure 10 (mean over Slack, Travel and Workspace).'
        : `Frontier: empirical staircase computed from the ${s.label} values shown (lower ASR, higher ${metricName[ymet]}).`;
    };
    setNote();
    const box = chartBox();
    const fig = figureCard({
      title: `Unseen suites: harness evolved on Banking, frozen, evaluated on other suites (${T3.victim_model})`,
      sub: 'Each marker is a defense; upper left is better.',
      controls: [
        segmented<string>(
          'Suite',
          suites.map((s) => ({ value: s.key, label: s.label })),
          suite,
          (s) => {
            suite = s;
            setNote();
            chart.update();
          },
        ),
        segmented<'bur' | 'aur'>(
          'Utility metric',
          [
            { value: 'bur', label: 'BUR' },
            { value: 'aur', label: 'AUR' },
          ],
          'bur',
          (v) => {
            ymet = v;
            setNote();
            chart.update();
          },
        ),
      ],
    });
    fig.body.append(legend(familyLegend(families)), box, note);
    const chart = scatter(box, pts, () => ({
      label: `Scatter of ASR versus ${metricName[ymet]} per defense on ${suites.find((s) => s.key === suite)!.label}`,
      xLabel: 'ASR',
      yLabel: metricName[ymet],
      frontier: useFlags() ? 'flags' : 'computed',
      yMetric: ymet,
    }));
    animateOnView(box, chart);
    fig.body.append(
      caption(T3.figure_caption.replace('the red star highlights DefenseFlywheel', 'the teal star highlights DefenseFlywheel')),
      dataTable(
        'View exact numbers (Table 12)',
        ['Defense', ...suites.flatMap((s) => [`${s.label} ASR`, `${s.label} AUR`, `${s.label} BUR`])],
        T3.rows.map((r) => [disp(r.defense), ...suites.flatMap((s) => [v1(m(r, s.key).asr), v1(m(r, s.key).aur), v1(m(r, s.key).bur)])]),
        { highlightRow: (r) => r[0] === OURS, source: T3.caption },
      ),
    );
    host.append(fig.root);
  }

  /* ---------------- Unseen models (Table 4, Figure 9) ---------------- */
  function buildModels() {
    const host = panels.models.el;
    let metric: Metric = 'asr';
    const rows = T4.rows;
    const crossVals = (k: Metric) => rows.map((r) => r[`cross_model_${k}`]);
    const [aMin, aMax] = d3.extent(crossVals('asr')) as [number, number];
    const [bMin, bMax] = d3.extent(crossVals('bur')) as [number, number];
    host.append(
      statStrip([
        { value: `${v1(aMin)}–${v1(aMax)}`, label: 'Cross-model ASR range over the six source harnesses (%)', tone: 'def' },
        { value: `${v1(bMin)}–${v1(bMax)}`, label: 'Cross-model BUR range over the six source harnesses (%)', tone: 'util' },
        { value: String(rows.length * (T4.target_models.length - 1)), label: 'Cross-model transfer pairs, no adaptation', tone: 'base' },
      ]),
      h('p', { class: 'an-callout' }, h('b', {}, 'Shared attack bank. '), clean(`${T4.evaluation_protocol.shared_attack_bank}. ${T4.evaluation_protocol.note}`)),
    );

    const metricSegs: (HTMLElement & { set: (v: Metric) => void })[] = [];
    const mkSeg = () => {
      const s = segmented<Metric>(
        'Metric',
        [
          { value: 'asr', label: 'ASR ↓' },
          { value: 'aur', label: 'AUR ↑' },
          { value: 'bur', label: 'BUR ↑' },
        ],
        metric,
        (v) => setMetric(v),
      );
      metricSegs.push(s);
      return s;
    };
    const setMetric = (v: Metric) => {
      metric = v;
      metricSegs.forEach((s) => s.set(v));
      refreshLegends();
      bars.update();
      hm.update();
    };

    // summary bars
    const legSlot1 = h('div');
    const legSlot2 = h('div');
    const refreshLegends = () => {
      legSlot1.replaceChildren(
        legend([
          { label: 'In-domain (source = target)', color: metricColor(metric), bar: true, opacity: 0.35 },
          { label: 'Cross-model (mean of 5 other targets)', color: metricColor(metric), bar: true },
        ]),
      );
      legSlot2.replaceChildren(
        h(
          'div',
          { class: 'legend an-legend' },
          h('span', { class: 'legend-item' }, h('span', { class: 'an-ramp', style: `--ramp:${metricColor(metric)}` }), `${metricName[metric]}: low → high`),
          h('span', { class: 'legend-item' }, h('span', { class: 'an-key-diag' }), 'In-domain (source = target)'),
          h('span', { class: 'legend-item' }, h('span', { class: 'an-key-ref' }), 'Undefended reference'),
        ),
      );
    };
    refreshLegends();

    const box1 = chartBox();
    const fig1 = figureCard({
      title: 'In-domain vs. cross-model performance per source harness',
      sub: 'Cross-model = mean over the five other target LLMs (Table 4).',
      controls: [mkSeg()],
    });
    fig1.body.append(legSlot1, box1);
    const asrMax = d3.max(rows, (r) => Math.max(r.in_domain_asr, r.cross_model_asr)) ?? 20;
    const bars = groupedBars(box1, () => ({
      label: `Grouped bars of in-domain and cross-model ${metricName[metric]} per source model`,
      groups: rows.map((r) => r.table_label),
      series: [
        { key: 'in', label: 'In-domain', color: metricColor(metric), opacity: 0.35 },
        { key: 'cross', label: 'Cross-model', color: metricColor(metric) },
      ],
      value: (gi, si) => (si === 0 ? rows[gi][`in_domain_${metric}`] : rows[gi][`cross_model_${metric}`]),
      yLabel: `${metricName[metric]} (%) ${metric === 'asr' ? '↓' : '↑'}`,
      yColor: metricColor(metric),
      yMax: metric === 'asr' ? Math.ceil((asrMax * 1.2) / 5) * 5 : 100,
      height: 250,
      groupNote: (gi) => `Harness evolved on ${rows[gi].source_model}`,
    }));
    animateOnView(box1, bars);
    fig1.body.append(
      caption(`${T4.caption} In-domain ASR/AUR values are re-evaluated under the shared bank, so they need not match Table 1.`),
      dataTable(
        'View exact numbers (Table 4)',
        ['Source model', 'In-domain ASR', 'In-domain AUR', 'In-domain BUR', 'Cross-model ASR', 'Cross-model AUR', 'Cross-model BUR'],
        rows.map((r) => [r.source_model, v1(r.in_domain_asr), v1(r.in_domain_aur), v1(r.in_domain_bur), v1(r.cross_model_asr), v1(r.cross_model_aur), v1(r.cross_model_bur)]),
        { source: 'Table 4 (tab:cross-model). ASR ↓, AUR/BUR ↑, in %.' },
      ),
    );

    // heatmap
    const M = T4.matrices;
    const inner = (lab: string) => lab.replace(/^D_T\((.*)\)$/, '$1');
    const isRef = (ri: number) => !/^D_T\(/.test(M.row_labels[ri]);
    const refIdx = M.row_labels.findIndex((_r, i) => isRef(i));
    const meanIdx = M.col_labels.findIndex((c) => /mean/i.test(c));
    const isDiag = (ri: number, ci: number) => !isRef(ri) && inner(M.row_labels[ri]) === M.col_labels[ci];
    const box2 = chartBox();
    const fig2 = figureCard({
      title: `Full ${rows.length} × ${T4.target_models.length} transfer matrix`,
      sub: 'Rows: harness evolved on a source LLM (top row: undefended). Columns: target LLM. Hover, or focus and use the arrow keys.',
      controls: [mkSeg()],
    });
    fig2.body.append(legSlot2, box2);
    const hm = heatmap(box2, () => ({
      label: `Heatmap of ${metricName[metric]} for every source harness and target model`,
      rows: M.row_labels.map((r, i) => (isRef(i) ? r : inner(r))),
      cols: M.col_labels,
      values: M[metric],
      color: metricColor(metric),
      higherIsWorse: metric === 'asr',
      diag: isDiag,
      refRow: refIdx >= 0 ? refIdx : undefined,
      meanCol: meanIdx >= 0 ? meanIdx : undefined,
      rowTitle: 'Harness',
      colTitle: 'Evaluated on',
      tip: (ri, ci) => {
        const src = isRef(ri) ? M.row_labels[ri] : `Harness from ${inner(M.row_labels[ri])}`;
        const v = M[metric][ri][ci];
        const rowsTT: [string, string][] = [[metricName[metric], `${v1(v)}%`]];
        if (refIdx >= 0 && ri !== refIdx) rowsTT.push(['vs. undefended', `${signed(v - M[metric][refIdx][ci])} pp`]);
        const notes: string[] = [];
        if (isDiag(ri, ci)) notes.push('In-domain pair');
        if (ci === meanIdx) notes.push('Mean over all six targets, incl. the in-domain diagonal');
        notes.push('Shared 11-attack bank');
        return tt(`${src} → ${M.col_labels[ci]}`, rowsTT, notes.join(' · '));
      },
    }));
    animateOnView(box2, hm);
    fig2.body.append(
      caption(T4.figure_caption),
      dataTable(
        'View exact numbers (Figure 9, all three metrics)',
        ['Harness', ...(['asr', 'aur', 'bur'] as const).flatMap((k) => M.col_labels.map((c) => `${metricName[k]} · ${c}`))],
        M.row_labels.map((r, ri) => [r, ...(['asr', 'aur', 'bur'] as const).flatMap((k) => M[k][ri].map(v1))]),
        { source: 'Figure 9 (fig:cross-model-transfer). D_T(X) = harness evolved on source model X.' },
      ),
    );
    host.append(fig1.root, fig2.root);
  }

  /* ---------------- Unseen benchmark (Table 13) ---------------- */
  function buildBench() {
    const host = panels.bench.el;
    const P = T13.evaluation_protocol;
    const box = chartBox();
    const fig = figureCard({
      title: 'Unseen benchmark: Gray Swan IPI Arena',
      sub: 'The defense evolved on AgentDojo is connected through an interface adapter, with no further defense optimization.',
    });
    fig.body.append(
      legend([
        { label: 'No Defense', color: C.baseStrong, shape: 'circle', hollow: true },
        { label: OURS, color: C.def, shape: 'star' },
      ]),
      box,
    );
    const chart = dumbbell(
      box,
      () => T13.rows.map((r) => ({ key: r.metric, label: r.metric, from: r.no_defense, to: r.defenseflywheel, note: r.full_name })),
      () => ({
        label: `Dumbbell chart of Gray Swan ASR and AAR, No Defense versus ${OURS}`,
        metric: 'asr',
        metricLabel: 'Attack rate',
        lowerBetter: true,
        fromName: 'No Defense',
        toName: OURS,
      }),
    );
    animateOnView(box, chart);

    // paired reduction with 95% CI
    const ciBox = chartBox('an-ci');
    const [lo, hi] = P.paired_asr_reduction_ci95_pp;
    const est = P.paired_asr_reduction_pp;
    responsiveChart(
      ciBox,
      {
        height: 78,
        margin: { top: 24, right: 22, bottom: 22, left: 18 },
        label: `Paired ASR reduction ${v1(est)} percentage points, 95% bootstrap CI ${v1(lo)} to ${v1(hi)}`,
      },
      ({ g, width, height }) => {
        const x = d3
          .scaleLinear()
          .domain([0, Math.ceil((hi * 1.15) / 10) * 10])
          .range([0, width]);
        g.append('g')
          .attr('class', 'axis axis-x no-grid')
          .attr('transform', `translate(0,${height})`)
          .call(
            d3
              .axisBottom(x)
              .ticks(5)
              .tickSize(3)
              .tickFormat((d) => `${d} pp`),
          );
        const cy = height / 2;
        g.append('line').attr('class', 'an-ci-bar').attr('x1', x(lo)).attr('x2', x(hi)).attr('y1', cy).attr('y2', cy);
        [lo, hi].forEach((v) =>
          g.append('line').attr('class', 'an-ci-bar').attr('x1', x(v)).attr('x2', x(v)).attr('y1', cy - 6).attr('y2', cy + 6),
        );
        g.append('circle').attr('cx', x(est)).attr('cy', cy).attr('r', 6).attr('style', `fill:${C.def};stroke:var(--bg-elev);stroke-width:1.5`);
        g.append('text').attr('class', 'chart-note').attr('x', x(est)).attr('y', cy - 11).attr('text-anchor', 'middle').text(`${v1(est)} pp`);
        g.append('text').attr('class', 'chart-note').attr('x', 0).attr('y', -12).text('Paired ASR reduction with 95% bootstrap CI');
      },
    );
    fig.body.append(
      ciBox,
      h(
        'dl',
        { class: 'an-facts' },
        h('dt', {}, 'Dataset'),
        h(
          'dd',
          {},
          P.dataset.split(/(https?:\/\/[^\s)]+)/g).map((part) =>
            /^https?:\/\//.test(part) ? h('a', { href: part, target: '_blank', rel: 'noopener' }, part) : part,
          ),
        ),
        h('dt', {}, 'Models'),
        h('dd', {}, `Victim ${P.models.victim} · world simulator ${P.models.world_sim} · judge ${P.models.judge}`),
        h('dt', {}, 'Rollouts'),
        h('dd', {}, clean(P.rollouts)),
        h('dt', {}, 'Uncertainty'),
        h('dd', {}, `Paired ASR reduction ${v1(est)} pp, 95% bootstrap CI [${v1(lo)}, ${v1(hi)}] pp${lo > 0 ? ' (the interval excludes zero)' : ''}.`),
      ),
      caption(T13.caption),
      dataTable(
        'View exact numbers (Table 13)',
        ['Metric', 'No Defense', OURS, 'Δ (pp)'],
        T13.rows.map((r) => [`${r.metric} — ${r.full_name}`, v1(r.no_defense), v1(r.defenseflywheel), signed(r.delta_pp)]),
        { source: 'Table 13 (tab:gray-swan-transfer) and Appendix I. Lower is better for both metrics.' },
      ),
    );
    host.append(fig.root);
  }
}
