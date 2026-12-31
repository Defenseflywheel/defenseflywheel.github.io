// Real-world harness tabs inside 03 · Generalization: OpenClaw (DTap) & VisualWebArena (WASP).
import { dataTable, h, segmented } from '../lib/dom';
import { figureCard } from '../lib/section';
import { isOurs, OURS, openclaw, wasp } from '../data';
import { animateOnView, C, caption, chartBox, legend, statStrip, v1 } from '../charts/analysis/common';
import { dumbbell, type DumbRow } from '../charts/analysis/dumbbell';
import { familyLegend, scatter, type ScPt } from '../charts/analysis/scatter';

type OCRow = { domain: string; is_source_domain?: boolean } & Record<string, number | string | boolean | undefined>;
const T5 = openclaw as unknown as {
  caption: string;
  evaluation_protocol: { harness: string; victim_model: string; benchmark: string; optimization_domain: string; evaluation_panel: string };
  rows: OCRow[];
  average_row: OCRow & { note: string };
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

/* ---------------- OpenClaw / DTap per-domain (Table 5) ---------------- */
export function buildOpenClawPanel(wrap: HTMLElement): void {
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
    out.sort((a, b) => Number(b.tag === 'source') - Number(a.tag === 'source'));
    out.forEach((r, i) => (r.groupStart = i === 0 ? 'Optimization domain' : i === 1 ? 'Transfer domains (zero-shot)' : undefined));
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
    title: 'OpenClaw on DTap: original harness H₀ → evolved harness H*',
    sub: 'Workflow is the optimization (source) domain; Average row matches Table 5.',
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
  wrap.append(fig.root);
}

/* ---------------- WASP (Table 10, Fig. 5) ---------------- */
export function buildWaspPanel(wrap: HTMLElement): void {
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
        ? 'Frontier: empirical Pareto frontier marked in Figure 5 (intermediate ASR vs. AUR).'
        : 'Frontier: empirical staircase computed from the end-to-end ASR and AUR values shown.');
  setNote();
  const box = chartBox();
  const fig = figureCard({
    title: 'VisualWebArena on WASP: ASR–AUR trade-off',
    sub: 'Upper left is better.',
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
