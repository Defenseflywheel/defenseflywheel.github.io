import { sectionHead } from '../lib/section';

export function mountHero(el: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(sectionHead(el.id, '', 'Hero', 'Hero (in progress)'));
  el.append(wrap);
}
