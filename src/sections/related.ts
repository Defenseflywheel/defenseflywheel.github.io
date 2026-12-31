// 08 · Related work — positioning map derived from §2 of the paper.
import { h } from '../lib/dom';
import { sectionHead } from '../lib/section';

type Col = 'static' | 'unilateral' | 'coevo';
type Row = 'weights' | 'prompt' | 'harness';

interface Cell {
  row: Row;
  col: Col;
  title: string;
  works: string[];
  note: string;
  ours?: boolean;
}

const ROWS: { key: Row; label: string; sub: string }[] = [
  { key: 'weights', label: 'Model weights', sub: 'fine-tuning, RL, self-play' },
  { key: 'prompt', label: 'Prompts', sub: 'instructions to a frozen model' },
  { key: 'harness', label: 'Executable harness', sub: 'prompts, validators, tool-control logic' },
];
const COLS: { key: Col; label: string; sub: string }[] = [
  { key: 'static', label: 'Static, expert-designed', sub: 'built against known attacks' },
  { key: 'unilateral', label: 'Unilateral evolution', sub: 'evolves against fixed benchmarks' },
  { key: 'coevo', label: 'Attack–defense co-evolution', sub: 'an attacker adapts to every update' },
];

const CELLS: Cell[] = [
  {
    row: 'weights',
    col: 'static',
    title: 'Safety alignment',
    works: ['Safe RLHF (Dai et al., 2024)'],
    note: 'Aligns model weights against known risks, requiring manual updates for emerging attacks.',
  },
  {
    row: 'weights',
    col: 'coevo',
    title: 'Model-level co-evolution',
    works: ['MART (Ge et al., 2024)', 'Lifelong Safety Alignment (Wang et al., 2025)', 'MAGIC (Wen et al., 2026)', 'Online self-play RL (Liu et al., 2025)', 'Be Your Own Red Teamer (Wang et al., 2026)'],
    note: 'Co-trains attacker and defender policies in model weights; strong, but tied to one backbone.',
  },
  {
    row: 'prompt',
    col: 'static',
    title: 'Prompt-based defenses',
    works: ['Delimiting', 'Repeat Prompt (AgentDojo)'],
    note: 'Adds boundary cues to preserve utility, but relies on the model obeying instructions.',
  },
  {
    row: 'prompt',
    col: 'unilateral',
    title: 'Prompt optimization',
    works: ['GEPA (Agrawal et al., 2026)'],
    note: 'Iteratively optimizes prompts from execution feedback against a fixed suite.',
  },
  {
    row: 'prompt',
    col: 'coevo',
    title: 'Prompt-level co-evolution',
    works: ['Privacy-risk search via simulation (Zhang et al., 2026)'],
    note: 'Revises guardrail prompts around a frozen model, limited by the narrow prompt surface.',
  },
  {
    row: 'harness',
    col: 'static',
    title: 'Runtime agent defenses',
    works: ['PI Detector', 'PIGuard (Li et al., 2025)', 'Tool Filter', 'PROGENT (Shi et al., 2026)', 'MELON (Zhu et al., 2025)', 'Task Shield (Jia et al., 2025)'],
    note: 'Expert-designed detectors, filters, and validators—complementary mechanisms that DefenseFlywheel can synthesize and combine.',
  },
  {
    row: 'harness',
    col: 'unilateral',
    title: 'Harness optimization',
    works: ['Meta-Harness (Lee et al., 2026)', 'Self-Harness (Zhang et al., 2026)', 'Recursive Harness Self-Improvement (Lee et al., 2026)', 'AutoSaddler (Park et al., 2026)', 'Darwin Gödel Machine (Zhang et al., 2025)', 'Hyperagents (Zhang et al., 2026)', 'SHE (Qu et al., 2026)'],
    note: 'Evolves harnesses around frozen LLMs against fixed benchmarks, where unilateral tuning can overfit.',
  },
  {
    row: 'harness',
    col: 'coevo',
    title: 'DefenseFlywheel',
    works: ['This work'],
    note: 'Co-evolves adaptive attacks and executable harness patches around a frozen LLM under utility bounds.',
    ours: true,
  },
];

export function mountRelated(el: HTMLElement): void {
  const wrap = h('div', { class: 'wrap-wide' });
  wrap.append(
    sectionHead(
      'related',
      '08',
      'Related work',
      'Where DefenseFlywheel sits',
      'Click a cell to compare optimization surface vs. adaptation regime.',
    ),
  );

  const detail = h('div', { class: 'pos-detail', 'aria-live': 'polite' });
  const grid = h('div', { class: 'pos-grid', role: 'grid', 'aria-label': 'Positioning of related work: optimization surface by adaptation regime' });
  grid.append(h('div', { class: 'pos-corner mono', role: 'presentation' }, 'surface ↓ · regime →'));
  for (const c of COLS) grid.append(h('div', { class: 'pos-colh', role: 'columnheader' }, h('b', {}, c.label), h('span', {}, c.sub)));

  const buttons: HTMLButtonElement[] = [];
  const show = (cell: Cell | undefined, btn: HTMLButtonElement) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    detail.innerHTML = '';
    if (!cell) {
      detail.append(h('p', { class: 'pos-empty' }, 'No line of work in the paper’s related-work discussion occupies this cell.'));
      return;
    }
    detail.append(
      h('div', { class: 'pos-d-kicker mono' }, `${ROWS.find((r) => r.key === cell.row)!.label} × ${COLS.find((c) => c.key === cell.col)!.label}`),
      h('h3', { class: cell.ours ? 'c-def' : '' }, cell.title),
      h('p', {}, cell.note),
      h('ul', { class: 'pos-works' }, cell.works.map((w) => h('li', {}, w))),
    );
  };

  let oursBtn: HTMLButtonElement | null = null;
  for (const r of ROWS) {
    grid.append(h('div', { class: 'pos-rowh', role: 'rowheader' }, h('b', {}, r.label), h('span', {}, r.sub)));
    for (const c of COLS) {
      const cell = CELLS.find((x) => x.row === r.key && x.col === c.key);
      const btn = h(
        'button',
        { type: 'button', class: `pos-cell${cell?.ours ? ' ours' : ''}${cell ? '' : ' empty'}`, 'aria-pressed': 'false', role: 'gridcell' },
        cell ? h('span', { class: 'pos-title' }, cell.title) : h('span', { class: 'pos-title' }, '—'),
        cell && !cell.ours ? h('span', { class: 'pos-count' }, `${cell.works.length} ${cell.works.length === 1 ? 'work' : 'works'}`) : null,
        cell?.ours ? h('span', { class: 'pos-count' }, 'this paper') : null,
      ) as HTMLButtonElement;
      btn.addEventListener('click', () => show(cell, btn));
      buttons.push(btn);
      grid.append(btn);
      if (cell?.ours) oursBtn = btn;
    }
  }
  wrap.append(h('div', { class: 'pos' }, grid, detail));
  if (oursBtn) show(CELLS.find((c) => c.ours), oursBtn);
  el.append(wrap);
}
