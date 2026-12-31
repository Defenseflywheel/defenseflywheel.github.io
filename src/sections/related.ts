import { sectionHead } from '../lib/section';

export function mountRelated(el: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(sectionHead(el.id, '', 'Related', 'Related (in progress)'));
  el.append(wrap);
}
