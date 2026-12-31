import { sectionHead } from '../lib/section';

export function mountMethod(el: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(sectionHead(el.id, '', 'Method', 'Method (in progress)'));
  el.append(wrap);
}
