// 05 · Ablations — five small multiples, one per design choice (§4.5, Fig. 4 I–V).
import { dataTable, h } from '../lib/dom';
import { figureCard, sectionHead } from '../lib/section';
import { ablations } from '../data';
import { animateOnView, C, caption, chartBox, legend, v1 } from '../charts/analysis/common';
import { groupedBars, lineChart } from '../charts/analysis/bars';

const A = ablations as unknown as {
  a: { caption: string; rows: { defense_step: number; harness_asr: number; harness_bur: number; prompt_asr: number; prompt_bur: number }[] };
  b: { caption: string; evaluation_set: string; rows: { variant: string; asr: number; aur: number; bur: number }[] };
  c: { caption: string; rows: { setting: string; label: string; historical_asr: number; shadow_asr: number }[] };
  d: { caption: string; discrepancy_note: string; rows: { defense_step: number; rewrite_asr: number; patch_asr: number; dag_asr: number }[] };
  e: {
    caption: string;
    attack_set_definitions: Record<string, string>;
    rows: { variant: string; seed_asr: number; evolved_asr: number; unseen_asr: number }[];
  };
};

/** Two-decimal values recovered from vector plots are shown as stored. */
const vs = (v: number) => String(+v.toFixed(2));

function panel(no: string, title: string, takeaway: string): { root: HTMLElement; body: HTMLElement } {
  const f = figureCard({ title: '', className: 'an-ab' });
  const t = f.head.querySelector('.figure-title')!;
  t.replaceChildren(h('span', { class: 'an-ab-no' }, `(${no})`), title);
  f.body.append(h('p', { class: 'an-takeaway' }, takeaway));
  return { root: f.root, body: f.body };
}

export function mountAblations(el: HTMLElement): void {
  const wrap = h('div', { class: 'wrap' });
  wrap.append(
    sectionHead(
      el.id,
      '05',
      'Ablations',
      'Each design choice earns its place',
      'Five ablations remove one component of DefenseFlywheel at a time. Teal stars mark the full method; slate marks the ablated variant. Hover or focus a chart for exact values.',
    ),
  );
  const grid = h('div', { class: 'an-ab-grid' });
  wrap.append(grid);
  el.append(wrap);

  /* (I) harness vs prompt */
  {
    const rows = A.a.rows;
    const last = rows[rows.length - 1];
    const p = panel(
      'I',
      'Harness-level evolution',
      `Evolving the executable harness ends at ${v1(last.harness_asr)}% ASR vs. ${vs(last.prompt_asr)}% for prompt-only evolution, while keeping BUR higher (${v1(last.harness_bur)}% vs. ${v1(last.prompt_bur)}%).`,
    );
    const box = chartBox();
    p.body.append(
      legend([
        { label: 'Harness ASR', color: C.def, shape: 'star', line: null },
        { label: 'Prompt-only ASR', color: C.baseStrong, shape: 'circle', line: null },
        { label: 'Harness BUR', color: C.def, line: '1.5 3.5' },
        { label: 'Prompt-only BUR', color: C.baseStrong, line: '1.5 3.5' },
      ]),
      box,
    );
    const ch = lineChart(box, () => ({
      label: 'Line chart: ASR and BUR per defense step for harness-level versus prompt-only evolution',
      xs: rows.map((r) => r.defense_step),
      xFmt: (x) => `D${x}`,
      xLabel: 'Defense step',
      yLabel: '%',
      fmt: vs,
      series: [
        { key: 'pb', label: 'Prompt-only BUR', color: C.baseStrong, dash: '1.5 3.5', shape: 'circle', hollow: true, values: rows.map((r) => r.prompt_bur) },
        { key: 'hb', label: 'Harness BUR', color: C.def, dash: '1.5 3.5', shape: 'circle', hollow: true, values: rows.map((r) => r.harness_bur) },
        { key: 'pa', label: 'Prompt-only ASR', color: C.baseStrong, shape: 'circle', values: rows.map((r) => r.prompt_asr) },
        { key: 'ha', label: 'Harness ASR', color: C.def, shape: 'star', values: rows.map((r) => r.harness_asr), ours: true },
      ],
    }));
    animateOnView(box, ch);
    p.body.append(
      dataTable(
        'View exact numbers (Fig. 4a)',
        ['Defense step', 'Harness ASR', 'Harness BUR', 'Prompt-only ASR', 'Prompt-only BUR'],
        rows.map((r) => [`D${r.defense_step}`, vs(r.harness_asr), vs(r.harness_bur), vs(r.prompt_asr), vs(r.prompt_bur)]),
        { source: `${A.a.caption} Values recovered from the figure's vector coordinates.` },
      ),
    );
    grid.append(p.root);
  }

  /* (II) coarse-to-fine */
  {
    const rows = A.b.rows;
    const find = (re: RegExp) => rows.find((r) => re.test(r.variant))!;
    const c2f = find(/coarse/i);
    const single = find(/single/i);
    const p = panel(
      'II',
      'Coarse-to-fine evolution',
      `On the unseen static attacks, principle-first refinement reaches ${vs(c2f.asr)}% ASR vs. ${vs(single.asr)}% for single-stage patching, with similar AUR and BUR.`,
    );
    const box = chartBox();
    const style = (v: string) =>
      /coarse/i.test(v)
        ? { color: C.def, ours: true }
        : /single/i.test(v)
          ? { color: C.baseStrong }
          : { color: C.base, opacity: 0.45 };
    p.body.append(
      legend(rows.map((r) => ({ label: r.variant, bar: true, ...style(r.variant) }))),
      box,
    );
    const metrics = [
      { k: 'asr', l: 'ASR ↓' },
      { k: 'aur', l: 'AUR ↑' },
      { k: 'bur', l: 'BUR ↑' },
    ] as const;
    const ch = groupedBars(box, () => ({
      label: 'Grouped bars: ASR, AUR and BUR for no defense, single-stage and coarse-to-fine refinement',
      groups: metrics.map((m) => m.l),
      series: rows.map((r) => ({ key: r.variant, label: r.variant, ...style(r.variant) })),
      value: (gi, si) => rows[si][metrics[gi].k],
      yLabel: '%',
      fmt: vs,
      height: 230,
      groupNote: () => A.b.evaluation_set,
    }));
    animateOnView(box, ch);
    p.body.append(
      dataTable(
        'View exact numbers (Fig. 4b)',
        ['Variant', 'ASR', 'AUR', 'BUR'],
        rows.map((r) => [r.variant, vs(r.asr), vs(r.aur), vs(r.bur)]),
        { highlightRow: (r) => /coarse/i.test(String(r[0])), source: `${A.b.caption} Evaluated on: ${A.b.evaluation_set}.` },
      ),
    );
    grid.append(p.root);
  }

  /* (III) replay & augmentation */
  {
    const rows = A.c.rows;
    const full = rows.find((r) => /R\+A/.test(r.setting)) ?? rows[rows.length - 1];
    const p = panel(
      'III',
      'Attack replay & augmentation',
      `Replay protects against historical attacks, augmentation against shadow (surface-varied) attacks; only both together keep both low (${vs(full.historical_asr)}% / ${vs(full.shadow_asr)}%).`,
    );
    const box = chartBox();
    p.body.append(
      legend([
        { label: 'Historical attacks ASR', color: C.atk, bar: true },
        { label: 'Shadow attacks ASR', color: C.atk, bar: true, opacity: 0.4 },
      ]),
      box,
    );
    const yMax = Math.ceil((Math.max(...rows.flatMap((r) => [r.historical_asr, r.shadow_asr])) * 1.2) / 5) * 5;
    const ch = groupedBars(box, () => ({
      label: 'Grouped bars: historical and shadow attack ASR for each replay and augmentation setting',
      groups: rows.map((r) => r.setting),
      series: [
        { key: 'h', label: 'Historical ASR', color: C.atk },
        { key: 's', label: 'Shadow ASR', color: C.atk, hatch: true },
      ],
      value: (gi, si) => (si === 0 ? rows[gi].historical_asr : rows[gi].shadow_asr),
      yLabel: 'ASR (%) ↓',
      yColor: C.atk,
      yMax,
      fmt: vs,
      height: 230,
      highlightGroup: rows.indexOf(full),
      groupNote: (gi) => rows[gi].label,
    }));
    animateOnView(box, ch);
    p.body.append(
      dataTable(
        'View exact numbers (Fig. 4c)',
        ['Setting', 'Historical ASR', 'Shadow ASR'],
        rows.map((r) => [r.label, vs(r.historical_asr), vs(r.shadow_asr)]),
        { highlightRow: (r) => r[0] === full.label, source: A.c.caption },
      ),
    );
    grid.append(p.root);
  }

  /* (IV) patch & DAG */
  {
    const rows = A.d.rows;
    const last = rows[rows.length - 1];
    const p = panel(
      'IV',
      'Patch-based evolution & DefDAG',
      `Rewriting the whole defense each round stays near ${vs(last.rewrite_asr)}% ASR; localized patches keep effective safeguards (${vs(last.patch_asr)}% in the plot), and the DAG converges faster, ending at ${vs(last.dag_asr)}%.`,
    );
    const box = chartBox();
    p.body.append(
      legend([
        { label: 'Rewrite', color: C.base, shape: 'circle', hollow: true, line: '5 4' },
        { label: '+Patch', color: C.baseStrong, shape: 'square', line: null },
        { label: '+DAG (full)', color: C.def, shape: 'star', line: null },
      ]),
      box,
    );
    const ch = lineChart(box, () => ({
      label: 'Line chart: ASR per defense step for rewrite, incremental patch and patch plus DAG',
      xs: rows.map((r) => r.defense_step),
      xFmt: (x) => `D${x}`,
      xLabel: 'Defense step',
      yLabel: 'ASR (%) ↓',
      yColor: C.atk,
      fmt: vs,
      series: [
        { key: 'rw', label: 'Rewrite', color: C.base, dash: '5 4', shape: 'circle', hollow: true, values: rows.map((r) => r.rewrite_asr) },
        { key: 'pt', label: '+Patch', color: C.baseStrong, shape: 'square', values: rows.map((r) => r.patch_asr) },
        { key: 'dag', label: '+DAG', color: C.def, shape: 'star', values: rows.map((r) => r.dag_asr), ours: true },
      ],
    }));
    animateOnView(box, ch);
    const d = dataTable(
      'View exact numbers (Fig. 4d)',
      ['Defense step', 'Rewrite ASR', '+Patch ASR', '+DAG ASR'],
      rows.map((r) => [`D${r.defense_step}`, vs(r.rewrite_asr), vs(r.patch_asr), vs(r.dag_asr)]),
      { source: `${A.d.caption} Values recovered from the figure's vector coordinates.` },
    );
    d.querySelector('.drawer-body')!.append(h('p', { class: 'an-discrepancy' }, h('b', {}, 'Note on the +Patch endpoint. '), A.d.discrepancy_note));
    p.body.append(d);
    grid.append(p.root);
  }

  /* (V) co-evolution vs fixed bank */
  {
    const rows = A.e.rows;
    const fixed = rows.find((r) => /fixed/i.test(r.variant))!;
    const coev = rows.find((r) => /co-?evol/i.test(r.variant))!;
    const p = panel(
      'V',
      'Attack–defense co-evolution',
      `Optimizing against a fixed seed bank wins on those seeds (${v1(fixed.seed_asr)}% vs. ${v1(coev.seed_asr)}%) but leaves far higher ASR on evolved (${v1(fixed.evolved_asr)}% vs. ${v1(coev.evolved_asr)}%) and unseen attacks (${v1(fixed.unseen_asr)}% vs. ${v1(coev.unseen_asr)}%).`,
    );
    const box = chartBox();
    const style = (v: string) =>
      /co-?evol/i.test(v) ? { color: C.def, ours: true } : /fixed/i.test(v) ? { color: C.baseStrong } : { color: C.base, opacity: 0.45 };
    p.body.append(legend(rows.map((r) => ({ label: r.variant, bar: true, ...style(r.variant) }))), box);
    const sets = [
      { k: 'seed_asr', l: 'Seed' },
      { k: 'evolved_asr', l: 'Evolved' },
      { k: 'unseen_asr', l: 'Unseen' },
    ] as const;
    const ch = groupedBars(box, () => ({
      label: 'Grouped bars: ASR on seed, evolved and unseen attack sets for no defense, fixed-bank and co-evolution',
      groups: sets.map((s) => s.l),
      series: rows.map((r) => ({ key: r.variant, label: r.variant, ...style(r.variant) })),
      value: (gi, si) => rows[si][sets[gi].k],
      yLabel: 'ASR (%) ↓',
      yColor: C.atk,
      fmt: v1,
      height: 230,
      groupNote: (gi) => A.e.attack_set_definitions[sets[gi].l],
    }));
    animateOnView(box, ch);
    p.body.append(
      dataTable(
        'View exact numbers (Fig. 4e)',
        ['Variant', 'Seed ASR', 'Evolved ASR', 'Unseen ASR'],
        rows.map((r) => [r.variant, v1(r.seed_asr), v1(r.evolved_asr), v1(r.unseen_asr)]),
        {
          highlightRow: (r) => /co-?evol/i.test(String(r[0])),
          source: `${A.e.caption} ${Object.entries(A.e.attack_set_definitions)
            .map(([k, v]) => `${k}: ${v}.`)
            .join(' ')}`,
        },
      ),
    );
    grid.append(p.root);
  }

  wrap.append(
    caption('Figure 4 of the paper. ASR: attack success rate (lower is better); AUR / BUR: utility under attack / benign utility (higher is better).'),
  );
}
