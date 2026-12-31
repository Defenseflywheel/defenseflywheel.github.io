// 07 · Cost — evolution-time cost and deployment-time overhead (App. B, Tables 6–7, Fig. 6).
import { dataTable, h, segmented } from '../lib/dom';
import { figureCard, sectionHead } from '../lib/section';
import { deployCost, evoCost, OURS } from '../data';
import { animateOnView, C, caption, chartBox, legend, statStrip, type LegendItem } from '../charts/analysis/common';
import { stackedBars, type StackPart } from '../charts/analysis/bars';

const T6 = evoCost as unknown as {
  caption: string;
  figure_caption: string;
  pricing_assumptions_usd_per_M_tokens: Record<string, { uncached_input: number; cached_input: number; output: number }>;
  summary_stats: {
    grand_total_usd: number;
    attack_share_pct: number;
    defense_proposal_avg_usd_per_accepted_update: number;
    defense_proposal_avg_refinement_attempts: number;
    defense_proposal_avg_sdk_sessions: number;
    final_two_rounds_share_pct: number;
  };
  rows: { component: string; model: string; input_uncached_m: number; input_cached_m: number; output_m: number; cost_usd: number }[];
  totals_by_model: { model: string; input_uncached_m: number; input_cached_m: number; output_m: number; cost_usd: number }[];
  per_round_usd: ({ round: number; total_usd: number; bar_label: number } & Record<string, number>)[];
};
const T7 = deployCost as unknown as {
  caption: string;
  figure_caption: string;
  rows: {
    snapshot: string;
    label: string;
    system_prompt_tokens: number;
    input_k_tokens: number;
    output_tokens: number;
    model_turns: number;
    median_time_s: number;
    ref_cost_usd_per_1k_tasks: number;
    system_messages_k: number;
    other_conversation_k: number;
    tool_schema_framing_k: number;
  }[];
};

const usd = (v: number, d = 2) => `$${v.toFixed(d)}`;
const disp = (s: string) => s.replace(/Def-?Fly[Ww]heel/, OURS);

export function mountCost(el: HTMLElement): void {
  const wrap = h('div', { class: 'wrap' });
  wrap.append(
    sectionHead(
      el.id,
      '05',
      'Cost & overhead',
      'What the flywheel costs to run, and to deploy',
      'One-time co-evolution cost vs. per-task deployment overhead once frozen.',
    ),
  );

  type Tab = 'evo' | 'deploy';
  const panels: Record<Tab, { el: HTMLElement; build: () => void; built: boolean }> = {
    evo: {
      el: h('div', { class: 'an-panel', id: 'cost-evo', role: 'tabpanel', 'aria-label': 'Evolution cost' }),
      build: () => buildEvolution(panels.evo.el),
      built: false,
    },
    deploy: {
      el: h('div', { class: 'an-panel', id: 'cost-deploy', role: 'tabpanel', 'aria-label': 'Deployment overhead' }),
      build: () => buildDeployment(panels.deploy.el),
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
    'Cost view',
    [
      { value: 'evo', label: `Evolution cost (${usd(T6.summary_stats.grand_total_usd)})`, title: 'Table 6, Fig. 6a' },
      { value: 'deploy', label: 'Deployment overhead', title: 'Table 7, Fig. 6b' },
    ],
    'evo',
    (t) => show(t),
  );
  tabs.classList.add('an-tabs');
  wrap.append(h('div', { class: 'an-tabbar' }, tabs), panels.evo.el, panels.deploy.el);
  el.append(wrap);
  show('evo');
}

function buildEvolution(wrap: HTMLElement) {
  const S = T6.summary_stats;
  const rounds = T6.per_round_usd;
  const first = rounds[0];
  const last = rounds[rounds.length - 1];
  wrap.append(
    statStrip([
      { value: usd(S.grand_total_usd), label: 'Total cost (5 rounds, GPT-4o)', tone: 'gold' },
      { value: `${S.attack_share_pct.toFixed(1)}%`, label: 'Spent on attack proposal + eval', tone: 'atk' },
      { value: usd(S.defense_proposal_avg_usd_per_accepted_update), label: 'Defense proposal / accepted update', tone: 'def' },
    ]),
  );
  // component keys in per_round_usd ↔ Table 6 component names
  const parts: StackPart[] = [
    { key: 'attack_proposal', label: 'Attack proposal', color: C.atk },
    { key: 'attack_evaluation', label: 'Attack evaluation', color: C.atk, hatch: true },
    { key: 'defense_proposal', label: 'Defense proposal', color: C.def },
    { key: 'defense_evaluation', label: 'Defense evaluation', color: C.def, hatch: true },
    { key: 'auxiliary', label: 'Auxiliary inference', color: C.base },
  ];
  const leg: LegendItem[] = parts.map((p) => ({ label: p.label, color: p.color, bar: true, opacity: p.hatch ? 0.45 : 1 }));
  const box = chartBox();
  const fig = figureCard({
    title: 'Evolution-time cost per round',
    sub: `Per-round cost grows from ${usd(first.total_usd)} in round ${first.round} to ${usd(last.total_usd)} in round ${last.round} as both attack and defense search become more difficult.`,
  });
  fig.body.append(legend(leg), box);
  const ch = stackedBars(box, () => ({
    label: 'Stacked bars of evolution cost per round, split by component',
    cats: rounds.map((r) => `Round ${r.round}`),
    catsShort: rounds.map((r) => `R${r.round}`),
    parts,
    value: (ci, key) => rounds[ci][key],
    totalLabel: (ci) => `$${rounds[ci].bar_label.toFixed(1)}`,
    yLabel: 'USD',
    fmt: (v) => `$${+v.toFixed(3)}`,
    tipFmt: (v) => `$${v.toFixed(3)}`,
    tipTotal: (ci) => usd(rounds[ci].total_usd, 3),
    height: 300,
  }));
  animateOnView(box, ch);
  fig.body.append(
    caption(T6.figure_caption),
    dataTable(
      'View exact numbers (Table 6, components)',
      ['Component', 'Model', 'Input uncached (M)', 'Input cached (M)', 'Output (M)', 'Cost (USD)'],
      [
        ...T6.rows.map((r) => [r.component, r.model, r.input_uncached_m, r.input_cached_m, r.output_m, r.cost_usd.toFixed(3)]),
        ...T6.totals_by_model.map((r) => [`Total · ${r.model}`, '', r.input_uncached_m, r.input_cached_m, r.output_m, r.cost_usd.toFixed(3)]),
        ['Grand total', '', '', '', '', S.grand_total_usd.toFixed(2)],
      ],
      { highlightRow: (r) => r[0] === 'Grand total', source: T6.caption },
    ),
    dataTable(
      'View exact numbers (Fig. 6a, per round)',
      ['Round', ...parts.map((p) => p.label), 'Total (USD)'],
      rounds.map((r) => [`Round ${r.round}`, ...parts.map((p) => r[p.key].toFixed(3)), r.total_usd.toFixed(3)]),
      { source: 'Per-round breakdown recovered from the bar heights of Figure 6(a); column sums match Table 6 to within $0.001.' },
    ),
  );
  wrap.append(fig.root);
}

function buildDeployment(wrap: HTMLElement) {
  const rows = T7.rows;
  const a = rows[0];
  const b = rows[rows.length - 1];
  const outRange = [Math.min(...rows.map((r) => r.output_tokens)), Math.max(...rows.map((r) => r.output_tokens))];
  const turnRange = [Math.min(...rows.map((r) => r.model_turns)), Math.max(...rows.map((r) => r.model_turns))];
  wrap.append(
    h(
      'p',
      { class: 'an-sublede' },
      `Frozen snapshots ${a.snapshot} → ${b.snapshot}: added input comes mostly from the larger system prompt, while output length (${outRange[0]}–${outRange[1]} tok) and turns (${turnRange[0].toFixed(2)}–${turnRange[1].toFixed(2)}) stay flat.`,
    ),
    statStrip([
      { value: `${a.system_prompt_tokens.toLocaleString('en-US')} → ${b.system_prompt_tokens.toLocaleString('en-US')}`, label: 'System-prompt tokens', tone: 'def' },
      { value: `${a.input_k_tokens.toFixed(2)}k → ${b.input_k_tokens.toFixed(2)}k`, label: 'Mean input tokens / task', tone: 'util' },
      { value: `${usd(a.ref_cost_usd_per_1k_tasks)} → ${usd(b.ref_cost_usd_per_1k_tasks)}`, label: 'Reference cost / 1,000 tasks', tone: 'gold' },
    ]),
  );
  const parts: StackPart[] = [
    { key: 'system_messages_k', label: 'System messages', color: C.def },
    { key: 'other_conversation_k', label: 'Other conversation', color: C.util, opacity: 0.55 },
    { key: 'tool_schema_framing_k', label: 'Tool schema / framing', color: C.base, opacity: 0.7 },
  ];
  const box = chartBox();
  const fig = figureCard({
    title: `Input-token composition per task, ${a.snapshot} → ${b.snapshot}`,
    sub: 'Bars: mean input tokens per task (k). Dashed line: system-prompt tokens. Under each bar: reference cost per 1,000 tasks.',
  });
  fig.body.append(
    legend([
      ...parts.map((p) => ({ label: p.label, color: p.color, bar: true, opacity: p.opacity })),
      { label: 'System-prompt tokens (right axis)', color: 'var(--ink-2)', shape: 'diamond' as const, line: '5 4' },
    ]),
    box,
  );
  const ch = stackedBars(box, () => ({
    label: 'Stacked bars of input-token composition per snapshot with a line for system-prompt tokens',
    cats: rows.map((r) => r.snapshot),
    parts,
    value: (ci, key) => rows[ci][key as keyof (typeof rows)[number]] as number,
    totalLabel: (ci) => `${rows[ci].input_k_tokens.toFixed(2)}k`,
    below: (ci) => usd(rows[ci].ref_cost_usd_per_1k_tasks),
    yLabel: 'k tokens / task',
    fmt: (v) => `${+v.toFixed(3)}`,
    tipFmt: (v) => `${v.toFixed(3)}k`,
    height: 320,
    line: {
      label: 'System-prompt tokens',
      values: rows.map((r) => r.system_prompt_tokens),
      color: 'var(--ink-2)',
      fmt: (v) => v.toLocaleString('en-US'),
      axisLabel: 'prompt tokens',
    },
    catNote: (ci) =>
      `${disp(rows[ci].label)} · output ${rows[ci].output_tokens} tok · ${rows[ci].model_turns} turns · ref. cost ${usd(rows[ci].ref_cost_usd_per_1k_tasks)}/1k tasks`,
  }));
  animateOnView(box, ch);
  fig.body.append(
    caption(T7.figure_caption),
    dataTable(
      'View exact numbers (Table 7 + Fig. 6b)',
      [
        'Snapshot',
        'Sys. prompt (tok)',
        'Input (k tok)',
        'Output (tok)',
        'Turns',
        'Median (s)',
        'Ref. cost ($/1k)',
        'Sys. msgs (k)',
        'Other conv. (k)',
        'Tool schema (k)',
      ],
      rows.map((r) => [
        disp(r.label),
        r.system_prompt_tokens,
        r.input_k_tokens.toFixed(2),
        r.output_tokens,
        r.model_turns.toFixed(2),
        r.median_time_s.toFixed(2),
        r.ref_cost_usd_per_1k_tasks.toFixed(2),
        r.system_messages_k.toFixed(3),
        r.other_conversation_k.toFixed(3),
        r.tool_schema_framing_k.toFixed(3),
      ]),
      { highlightRow: (r) => String(r[0]).includes(OURS), source: 'Table 7 (tab:deployment-overhead); composition from Figure 6(b).' },
    ),
  );
  wrap.append(fig.root);
}
