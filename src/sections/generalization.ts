// 04 · Transfer — generalization of the frozen evolved harness (§4.4, App. F–I).
import * as d3 from 'd3';
import { h, segmented } from '../lib/dom';
import { figureCard, sectionHead, tt } from '../lib/section';
import { crossAttack, crossModel, crossScenario, isOurs, OURS } from '../data';
import { animateOnView, C, caption, chartBox, legend, signed, statStrip, v1 } from '../charts/analysis/common';
import { dumbbell, type DumbRow } from '../charts/analysis/dumbbell';
import { scatter, type ScPt } from '../charts/analysis/scatter';
import { buildFamilyLegend } from '../lib/pareto';
import { heatmap } from '../charts/analysis/heatmap';
import { buildOpenClawPanel } from './casestudies';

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

const metricName = { asr: 'ASR', aur: 'AUR', bur: 'BUR' } as const;
type Metric = keyof typeof metricName;
const metricColor = (m: string) => (m === 'asr' ? C.atk : C.util);
const disp = (name: string) => (isOurs(name) ? OURS : name);

export function mountGeneralization(el: HTMLElement): void {
  const wrap = h('div', { class: 'wrap' });
  wrap.append(
    sectionHead(
      el.id,
      '03',
      'Generalization',
      'Transfer across attacks, suites, models, and harnesses',
      'Frozen harnesses transfer zero-shot to unseen attacks, suites, and models; the same loop also hardens OpenClaw.',
    ),
  );

  type Tab = 'attacks' | 'suites' | 'models' | 'openclaw';
  const panels: Record<Tab, { el: HTMLElement; build: () => void; built: boolean }> = {
    attacks: { el: h('div', { class: 'an-panel', id: 'transfer-attacks', role: 'tabpanel', 'aria-label': 'Unseen attacks' }), build: buildAttacks, built: false },
    suites: { el: h('div', { class: 'an-panel', id: 'transfer-suites', role: 'tabpanel', 'aria-label': 'Unseen suites' }), build: buildSuites, built: false },
    models: { el: h('div', { class: 'an-panel', id: 'transfer-models', role: 'tabpanel', 'aria-label': 'Unseen models' }), build: buildModels, built: false },
    openclaw: {
      el: h('div', { class: 'an-panel', id: 'transfer-openclaw', role: 'tabpanel', 'aria-label': 'OpenClaw (DTap)' }),
      build: () => buildOpenClawPanel(panels.openclaw.el),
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
    'Generalization setting',
    [
      { value: 'attacks', label: 'Unseen attacks', title: 'Table 2' },
      { value: 'suites', label: 'Unseen suites', title: 'Tables 3 & 12, Figure 10' },
      { value: 'models', label: 'Unseen models', title: 'Table 4 & Figure 9' },
      { value: 'openclaw', label: 'OpenClaw (DTap)', title: 'Table 5' },
    ],
    'attacks',
    (t) => show(t),
  );
  tabs.classList.add('an-tabs');
  wrap.append(h('div', { class: 'an-tabbar' }, tabs), ...Object.values(panels).map((p) => p.el));
  el.append(wrap);
  // deep links: #transfer-attacks | #transfer-suites | #transfer-models | #transfer-openclaw
  const fromHash = (): Tab | null => {
    const m = /^#transfer-(attacks|suites|models|openclaw)$/.exec(location.hash);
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
        { value: `${v1(sm(none).asr)} → ${v1(sm(ours).asr)}`, label: `Mean ASR, ${statics.length} static attacks (%)`, tone: 'def' },
        { value: v1(sm(ours).aur), label: `Mean AUR (%) · base ${v1(sm(none).aur)}`, tone: 'util' },
        { value: `${v1(cell(none, av.key).asr)} → ${v1(cell(ours, av.key).asr)}`, label: `Adaptive ${av.name} ASR (%)`, tone: 'atk' },
        { value: v1(cell(ours, av.key).aur), label: `Adaptive AUR (%) · base ${v1(cell(none, av.key).aur)}`, tone: 'util' },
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
      sub: 'AgentDojo Banking; pick a baseline to overlay (◆).',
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
      caption('Four static unseen attacks plus adaptive AGENTVIGIL evaluated separately (Table 2).'),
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
    let scale: 'linear' | 'sqrt' = 'linear';
    const hiddenFamilies = new Set<string>();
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
    const useFlags = () => suite === 'transfer_avg' && ymet === 'bur' && hiddenFamilies.size === 0;
    const pts = (): ScPt[] =>
      T3.rows
        .filter((r) => !hiddenFamilies.has(r.family))
        .map((r) => ({
          name: disp(r.defense),
          family: r.family,
          x: m(r, suite).asr,
          y: m(r, suite)[ymet],
          flag: useFlags() ? r.on_pareto_frontier_transfer_asr_bur : undefined,
          ours: isOurs(r.defense),
        }));
    const box = chartBox();
    const fig = figureCard({
      title: `Banking-evolved harness on unseen suites (${T3.victim_model})`,
      sub: 'Hover any defense for details; click a family pill to filter.',
      controls: [
        segmented<string>(
          'Suite',
          suites.map((s) => ({ value: s.key, label: s.label })),
          suite,
          (s) => {
            suite = s;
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
            chart.update();
          },
        ),
        segmented<'linear' | 'sqrt'>(
          'ASR axis scale',
          [
            { value: 'linear', label: 'Linear' },
            { value: 'sqrt', label: '√ zoom', title: 'Square-root scale spreads out the low-ASR region' },
          ],
          'linear',
          (v) => {
            scale = v;
            chart.update();
          },
        ),
      ],
    });
    const famLegend = buildFamilyLegend({
      families,
      hidden: hiddenFamilies,
      onToggle: () => chart.update(),
      onHover: (f) => chart.highlightFamily(f),
    });
    fig.body.append(famLegend, box);
    const chart = scatter(box, pts, () => ({
      label: `Scatter of ASR versus ${metricName[ymet]} per defense on ${suites.find((s) => s.key === suite)!.label}`,
      xLabel: 'ASR',
      yLabel: metricName[ymet],
      frontier: useFlags() ? 'flags' : 'computed',
      yMetric: ymet,
      scale,
    }));
    animateOnView(box, chart);
    fig.body.append(
      caption('Zero-shot transfer from Banking to Slack, Travel, and Workspace (Tables 3 & 12, Fig. 10).'),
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
        { value: `${v1(aMin)}–${v1(aMax)}`, label: 'Cross-model ASR range (%)', tone: 'def' },
        { value: `${v1(bMin)}–${v1(bMax)}`, label: 'Cross-model BUR range (%)', tone: 'util' },
        { value: String(rows.length * (T4.target_models.length - 1)), label: 'Cross-model transfer pairs (zero-shot)', tone: 'base' },
      ]),
    );

    const legSlot = h('div');
    const refreshLegend = () => {
      legSlot.replaceChildren(
        h(
          'div',
          { class: 'legend an-legend' },
          h('span', { class: 'legend-item' }, h('span', { class: 'an-ramp', style: `--ramp:${metricColor(metric)}` }), `${metricName[metric]}: low → high`),
          h('span', { class: 'legend-item' }, h('span', { class: 'an-key-diag' }), 'In-domain (source = target)'),
          h('span', { class: 'legend-item' }, h('span', { class: 'an-key-ref' }), 'Undefended reference'),
        ),
      );
    };
    refreshLegend();

    const metricSeg = segmented<Metric>(
      'Metric',
      [
        { value: 'asr', label: 'ASR ↓' },
        { value: 'aur', label: 'AUR ↑' },
        { value: 'bur', label: 'BUR ↑' },
      ],
      metric,
      (v) => {
        metric = v;
        refreshLegend();
        hm.update();
      },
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
      title: `Cross-model transfer matrix (${rows.length} × ${T4.target_models.length})`,
      sub: 'Rows: source harness (top: undefended). Columns: target LLM.',
      controls: [metricSeg],
    });
    fig2.body.append(legSlot, box2);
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
        if (ci === meanIdx) notes.push('Mean over all six targets');
        notes.push('Shared 11-attack bank');
        return tt(`${src} → ${M.col_labels[ci]}`, rowsTT, notes.join(' · '));
      },
    }));
    animateOnView(box2, hm);
    fig2.body.append(
      caption('In-domain ASR/AUR values are re-evaluated under the shared 11-attack bank (Table 4 & Fig. 9).'),
    );
    host.append(fig2.root);
  }
}
