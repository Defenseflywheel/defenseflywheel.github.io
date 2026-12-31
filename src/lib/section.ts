// Shared section scaffolding: numbered eyebrow + title + lede.
import { h } from './dom';

export function sectionHead(id: string, no: string, eyebrow: string, title: string, lede?: string | Node): HTMLElement {
  return h(
    'div',
    { class: 'section-head' },
    h('div', { class: 'eyebrow' }, h('span', { class: 'no' }, no), h('span', {}, '·'), h('span', {}, eyebrow)),
    h('h2', { id: `${id}-h` }, title),
    lede ? h('p', { class: 'lede' }, lede) : null,
  );
}

/** Figure card with a header row (title/subtitle on the left, controls on the right). */
export function figureCard(opts: {
  title: string;
  sub?: string | Node;
  controls?: (Node | null)[];
  className?: string;
}): { root: HTMLElement; body: HTMLElement; head: HTMLElement } {
  const head = h(
    'div',
    { class: 'figure-head' },
    h('div', {}, h('h3', { class: 'figure-title' }, opts.title), opts.sub ? h('p', { class: 'figure-sub' }, opts.sub) : null),
    opts.controls?.length ? h('div', { class: 'controls' }, opts.controls) : null,
  );
  const body = h('div', { class: 'figure-body' });
  const root = h('figure', { class: `figure ${opts.className ?? ''}` }, head, body);
  return { root, body, head };
}

/** Tooltip HTML helper. */
export function tt(title: string, rows: [string, string][], note?: string): string {
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
  return (
    `<div class="tt-title">${esc(title)}</div>` +
    rows.map(([k, v]) => `<div class="tt-row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('') +
    (note ? `<div class="tt-note">${esc(note)}</div>` : '')
  );
}
