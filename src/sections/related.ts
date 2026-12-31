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
    note: 'Existing defenses include safety alignment of the model itself; keeping safeguards up to date requires experts to analyze failures and anticipate new attacks.',
  },
  {
    row: 'weights',
    col: 'coevo',
    title: 'Model-level co-evolution',
    works: ['MART (Ge et al., 2024)', 'Lifelong Safety Alignment (Wang et al., 2025)', 'MAGIC (Wen et al., 2026)', 'Online self-play RL (Liu et al., 2025)', 'Be Your Own Red Teamer (Wang et al., 2026)'],
    note: 'Alternate adversarial generation with safety fine-tuning, or train attacker and defender policies with RL and self-play. Strong robustness, but the safeguards are tied to specific weights.',
  },
  {
    row: 'prompt',
    col: 'static',
    title: 'Prompt-based defenses',
    works: ['Delimiting', 'Repeat Prompt (AgentDojo)'],
    note: 'Reinforce instruction boundaries through context formatting and reminders. They preserve utility, but protection depends on the model following the added guidance.',
  },
  {
    row: 'prompt',
    col: 'unilateral',
    title: 'Prompt optimization',
    works: ['GEPA (Agrawal et al., 2026)'],
    note: 'Iterative prompt optimization from execution feedback against a fixed suite.',
  },
  {
    row: 'prompt',
    col: 'coevo',
    title: 'Prompt-level co-evolution',
    works: ['Privacy-risk search via simulation (Zhang et al., 2026)'],
    note: 'Keep the backbone frozen and iteratively revise guardrail instructions. Portable, but limited by a narrow prompt space and imperfect instruction following.',
  },
  {
    row: 'harness',
    col: 'static',
    title: 'Runtime agent defenses',
    works: ['PI Detector', 'PIGuard (Li et al., 2025)', 'Tool Filter', 'PROGENT (Shi et al., 2026)', 'MELON (Zhu et al., 2025)', 'Task Shield (Jia et al., 2025)'],
    note: 'Content detection, tool-access control and behavioral validation provide complementary mechanisms. DefenseFlywheel treats such mechanisms as components of its executable search space.',
  },
  {
    row: 'harness',
    col: 'unilateral',
    title: 'Harness optimization',
    works: ['Meta-Harness (Lee et al., 2026)', 'Self-Harness (Zhang et al., 2026)', 'Recursive Harness Self-Improvement (Lee et al., 2026)', 'AutoSaddler (Park et al., 2026)', 'Darwin Gödel Machine (Zhang et al., 2025)', 'Hyperagents (Zhang et al., 2026)', 'SHE (Qu et al., 2026)'],
    note: 'Iteratively evolving executable harnesses around frozen LLMs can substantially improve performance without retraining. But unilateral evolution over fixed benchmarks or static safety suites can overfit and generalize poorly (Wang et al., 2026).',
  },
  {
    row: 'harness',
    col: 'coevo',
    title: 'DefenseFlywheel',
    works: ['This work'],
    note: 'Adversarial co-evolution at the executable-harness level around a frozen backbone: the attacker adapts to each revised harness, while the defender searches beyond prompts to validators and tool-control logic, using coarse-to-fine refinement, DefDAG, and replay and augmentation to curb overfitting under utility constraints.',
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
      'Two questions place a defense: what does it change, and what does it change against? Click a cell to read how the paper positions that line of work.',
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

  wrap.append(
    h(
      'div',
      { class: 'pos-attacks' },
      h('h3', {}, 'On the attack side'),
      h(
        'p',
        {},
        'Automated attacks have moved from gradient-searched adversarial suffixes (Zou et al., 2023) to LLM-driven discovery of jailbreak strategies and diverse prompts from black-box feedback (AutoDAN-Turbo, Rainbow Teaming, PLAGUE), and on to agents that break adversarial-example defenses (AutoAdvExBench) or design attack algorithms themselves (Claudini). DefenseFlywheel’s attacker instead evolves ',
        h('em', {}, 'alongside'),
        ' an executable defense harness. It separates reusable strategy discovery from task-specific payload refinement, uses the current harness implementation and rollout feedback in both stages, and keeps strategies diverse within and across rounds.',
      ),
    ),
  );
  el.append(wrap);
}
