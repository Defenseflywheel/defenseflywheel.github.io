// Tiny DOM helpers (no framework).

type Attrs = Record<string, string | number | boolean | null | undefined | EventListener>;
type Child = Node | string | number | null | undefined | false | Child[];

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') {
      el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
    } else if (k === 'html') {
      el.innerHTML = String(v);
    } else if (v === true) {
      el.setAttribute(k, '');
    } else {
      el.setAttribute(k, String(v));
    }
  }
  append(el, children);
  return el;
}

export function append(el: Node, children: Child[]): void {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
}

export function $(sel: string, root: ParentNode = document): HTMLElement {
  const el = root.querySelector(sel);
  if (!el) throw new Error(`Missing element ${sel}`);
  return el as HTMLElement;
}

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** Format a percentage value exactly as stored (one decimal, as in the paper). */
export function pct(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  return v.toFixed(digits);
}

export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Segmented control (radio-group semantics, arrow-key navigable). */
export function segmented<T extends string>(
  label: string,
  options: { value: T; label: string; title?: string }[],
  initial: T,
  onChange: (v: T) => void,
): HTMLElement & { set: (v: T) => void } {
  const wrap = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label }) as unknown as HTMLElement & {
    set: (v: T) => void;
  };
  let current = initial;
  const buttons = options.map((o) => {
    const b = h(
      'button',
      {
        type: 'button',
        role: 'radio',
        class: 'seg-btn',
        title: o.title,
        'aria-checked': String(o.value === initial),
        tabindex: o.value === initial ? 0 : -1,
        'data-value': o.value,
      },
      o.label,
    );
    b.addEventListener('click', () => select(o.value, true));
    b.addEventListener('keydown', (e) => {
      const i = options.findIndex((x) => x.value === current);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        select(options[(i + 1) % options.length].value, true, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        select(options[(i - 1 + options.length) % options.length].value, true, true);
      }
    });
    return b;
  });
  function select(v: T, fire: boolean, focus = false) {
    current = v;
    buttons.forEach((b) => {
      const on = b.dataset.value === v;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    if (fire) onChange(v);
  }
  wrap.append(...buttons);
  wrap.set = (v: T) => select(v, false);
  return wrap;
}

/** Collapsible "view exact numbers" drawer with a data table. */
export function dataTable(
  summary: string,
  columns: string[],
  rows: (string | number)[][],
  opts: { caption?: string; source?: string; highlightRow?: (r: (string | number)[]) => boolean } = {},
): HTMLDetailsElement {
  const table = h(
    'table',
    { class: 'data-table' },
    opts.caption ? h('caption', {}, opts.caption) : null,
    h('thead', {}, h('tr', {}, columns.map((c, i) => h('th', { scope: 'col', class: i ? 'num' : '' }, c)))),
    h(
      'tbody',
      {},
      rows.map((r) =>
        h(
          'tr',
          { class: opts.highlightRow?.(r) ? 'is-ours' : '' },
          r.map((c, i) => (i === 0 ? h('th', { scope: 'row' }, String(c)) : h('td', { class: 'num' }, String(c)))),
        ),
      ),
    ),
  );
  return h(
    'details',
    { class: 'drawer' },
    h('summary', {}, summary),
    h('div', { class: 'drawer-body' }, h('div', { class: 'table-scroll' }, table), opts.source ? h('p', { class: 'src' }, opts.source) : null),
  );
}
