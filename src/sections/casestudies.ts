// OpenClaw (DTap) tab inside 03 · Generalization.
import { h, segmented } from '../lib/dom';
import { figureCard } from '../lib/section';
import { OURS, openclaw } from '../data';
import { animateOnView, C, caption, chartBox, legend, statStrip, v1 } from '../charts/analysis/common';
import { dumbbell, type DumbRow } from '../charts/analysis/dumbbell';

type OCRow = { domain: string; is_source_domain?: boolean } & Record<string, number | string | boolean | undefined>;
const T5 = openclaw as unknown as {
  caption: string;
  evaluation_protocol: { harness: string; victim_model: string; benchmark: string; optimization_domain: string; evaluation_panel: string };
  rows: OCRow[];
  average_row: OCRow & { note: string };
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
    sub: 'Workflow is the optimization (source) domain; all other domains are zero-shot transfer.',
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
  fig.body.append(caption(T5.caption.replace(/H_0/g, 'H₀')));
  wrap.append(fig.root);
}
