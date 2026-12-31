// STUB — owned by the 'charts' helper (see DESIGN.md §5). Replace entirely.
import { sectionHead } from '../lib/section';

export function mountCaseStudies(el: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(sectionHead(el.id, '', 'CaseStudies', 'CaseStudies (in progress)'));
  el.append(wrap);
}
