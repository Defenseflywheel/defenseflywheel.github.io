// STUB — owned by the 'charts' helper (see DESIGN.md §5). Replace entirely.
import { sectionHead } from '../lib/section';

export function mountAblations(el: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(sectionHead(el.id, '', 'Ablations', 'Ablations (in progress)'));
  el.append(wrap);
}
