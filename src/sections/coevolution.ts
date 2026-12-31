import { sectionHead } from '../lib/section';

export function mountCoevolution(el: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(sectionHead(el.id, '', 'Coevolution', 'Coevolution (in progress)'));
  el.append(wrap);
}
