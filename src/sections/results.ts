import { sectionHead } from '../lib/section';

export function mountResults(el: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(sectionHead(el.id, '', 'Results', 'Results (in progress)'));
  el.append(wrap);
}
