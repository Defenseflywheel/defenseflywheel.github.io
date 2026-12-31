// Shared building blocks for the analysis sections (04–07).
// Every color is a CSS custom property set through the `style` attribute, so a
// theme switch never requires a redraw.
import * as d3 from 'd3';
import { h } from '../../lib/dom';
import { hideTip, showTip, showTipAt } from '../../lib/tooltip';
import type { Sel } from '../../lib/chart';

// d3's package.json declares `sideEffects: false`, so the bundler drops
// d3-transition's prototype patch (selection.transition) unless one of its
// exports is referenced. This reference keeps it in the bundle.
if (typeof d3.transition !== 'function') console.warn('[analysis] d3-transition missing');

export type Css = string; // e.g. 'var(--def)'

export const C = {
  atk: 'var(--atk)',
  def: 'var(--def)',
  util: 'var(--util)',
  base: 'var(--base)',
  baseStrong: 'var(--base-strong)',
  gold: 'var(--gold)',
  ink: 'var(--ink)',
  ink3: 'var(--ink-3)',
  bg: 'var(--bg-elev)',
} as const;

/** Stroke dash per metric (color is never the only cue). */
export const DASH: Record<string, string | null> = {
  asr: null,
  aur: '6 4',
  bur: '1.5 3.5',
  aar: '9 3 2 3',
};

/** Format a stored value with one decimal (as in the paper). */
export const v1 = (v: number) => v.toFixed(1);
export const signed = (v: number, d = 1) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v).toFixed(d)}`;

export function starPath(size = 150): string {
  return d3.symbol().type(d3.symbolStar).size(size)() ?? '';
}

export type Shape = 'circle' | 'square' | 'triangle' | 'diamond' | 'cross' | 'star' | 'wye';
const SYMBOLS: Record<Shape, d3.SymbolType> = {
  circle: d3.symbolCircle,
  square: d3.symbolSquare,
  triangle: d3.symbolTriangle,
  diamond: d3.symbolDiamond,
  cross: d3.symbolCross,
  star: d3.symbolStar,
  wye: d3.symbolWye,
};
export function symbolPath(shape: Shape, size = 64): string {
  return d3.symbol().type(SYMBOLS[shape]).size(size)() ?? '';
}

/** Small inline SVG glyph for HTML legends. */
export function glyph(opts: { shape?: Shape; line?: string | null; color: Css; hollow?: boolean; bar?: boolean; opacity?: number }): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', opts.line !== undefined ? '26' : '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('an-glyph');
  if (opts.bar) {
    const r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', '1');
    r.setAttribute('y', '2');
    r.setAttribute('width', '12');
    r.setAttribute('height', '10');
    r.setAttribute('rx', '2');
    r.setAttribute('style', `fill:${opts.color};fill-opacity:${opts.opacity ?? 1}`);
    svg.append(r);
    return svg;
  }
  const cx = opts.line !== undefined ? 13 : 7;
  if (opts.line !== undefined) {
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', '1');
    l.setAttribute('x2', '25');
    l.setAttribute('y1', '7');
    l.setAttribute('y2', '7');
    l.setAttribute('style', `stroke:${opts.color};stroke-width:2;${opts.line ? `stroke-dasharray:${opts.line}` : ''}`);
    svg.append(l);
  }
  if (opts.shape) {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', symbolPath(opts.shape, opts.shape === 'star' ? 90 : 50));
    p.setAttribute('transform', `translate(${cx},7)`);
    p.setAttribute(
      'style',
      opts.hollow ? `fill:var(--bg-elev);stroke:${opts.color};stroke-width:1.6` : `fill:${opts.color};stroke:var(--bg-elev);stroke-width:1`,
    );
    svg.append(p);
  }
  return svg;
}

export interface LegendItem {
  label: string;
  color: Css;
  shape?: Shape;
  line?: string | null;
  hollow?: boolean;
  bar?: boolean;
  opacity?: number;
}
export function legend(items: LegendItem[], label = 'Legend'): HTMLElement {
  return h(
    'div',
    { class: 'legend an-legend', role: 'list', 'aria-label': label },
    items.map((it) => h('span', { class: 'legend-item', role: 'listitem' }, glyph(it), it.label)),
  );
}

/** Attach hover + keyboard-focus tooltips to a selection. */
export function bindTip<E extends Element, D, P extends d3.BaseType>(
  sel: d3.Selection<E, D, P, unknown>,
  html: (d: D) => string,
  focusable = true,
) {
  sel
    .on('pointerenter pointermove', function (ev, d) {
      const e = ev as unknown as PointerEvent;
      showTip(html(d), e.clientX, e.clientY);
    })
    .on('pointerleave', () => hideTip());
  if (focusable) {
    sel
      .attr('tabindex', 0)
      .attr('focusable', 'true')
      .on('focus', function (_ev, d) {
        showTipAt(html(d), this as Element);
      })
      .on('blur', () => hideTip());
  }
}

/** Container helper for one chart inside a figure body. */
export function chartBox(cls = ''): HTMLDivElement {
  return h('div', { class: `an-chart ${cls}` });
}

export interface StatItem {
  value: string;
  label: string;
  tone?: 'atk' | 'def' | 'util' | 'gold' | 'base';
  sub?: string;
}
export function statStrip(items: StatItem[]): HTMLElement {
  return h(
    'div',
    { class: 'an-stats' },
    items.map((s) =>
      h(
        'div',
        { class: `an-stat ${s.tone ? `tone-${s.tone}` : ''}` },
        h('div', { class: 'an-stat-v' }, s.value),
        h('div', { class: 'an-stat-l' }, s.label),
        s.sub ? h('div', { class: 'an-stat-s' }, s.sub) : null,
      ),
    ),
  );
}

/** Wrap the figure body with a caption paragraph. */
export function caption(text: string | Node): HTMLElement {
  return h('figcaption', {}, typeof text === 'string' ? clean(text) : text);
}

/** Normalize LaTeX-isms that survive in verbatim captions (en dashes, >=). */
export function clean(s: string): string {
  return s.replace(/--/g, '–').replace(/>=/g, '≥').replace(/<=/g, '≤');
}

/**
 * Greedy label placement: tries right/left/above/below of each anchor and
 * hides a label only when every slot collides. Items are placed in order.
 */
export function placeLabels(
  g: Sel<SVGGElement>,
  items: { x: number; y: number; text: string; cls?: string; r?: number }[],
  bounds: { width: number; height: number },
  avoid: { x0: number; y0: number; x1: number; y1: number }[] = [],
) {
  const placed: { x0: number; y0: number; x1: number; y1: number }[] = [...avoid];
  const overlaps = (b: { x0: number; y0: number; x1: number; y1: number }) =>
    b.x0 < -4 ||
    b.x1 > bounds.width + 4 ||
    b.y0 < -6 ||
    b.y1 > bounds.height + 2 ||
    placed.some((p) => !(b.x1 < p.x0 || b.x0 > p.x1 || b.y1 < p.y0 || b.y0 > p.y1));
  for (const it of items) {
    const w = it.text.length * 6.1 + 2;
    const hgt = 12;
    const r = (it.r ?? 6) + 3;
    const slots: { x: number; y: number; anchor: string; box: { x0: number; y0: number; x1: number; y1: number } }[] = [
      { x: it.x + r, y: it.y + 4, anchor: 'start', box: { x0: it.x + r, y0: it.y - hgt / 2, x1: it.x + r + w, y1: it.y + hgt / 2 } },
      { x: it.x - r, y: it.y + 4, anchor: 'end', box: { x0: it.x - r - w, y0: it.y - hgt / 2, x1: it.x - r, y1: it.y + hgt / 2 } },
      { x: it.x, y: it.y - r - 2, anchor: 'middle', box: { x0: it.x - w / 2, y0: it.y - r - hgt, x1: it.x + w / 2, y1: it.y - r } },
      { x: it.x, y: it.y + r + 10, anchor: 'middle', box: { x0: it.x - w / 2, y0: it.y + r, x1: it.x + w / 2, y1: it.y + r + hgt } },
    ];
    const slot = slots.find((s) => !overlaps(s.box));
    if (!slot) continue;
    placed.push(slot.box);
    g.append('text')
      .attr('class', `pt-label ${it.cls ?? ''}`)
      .attr('x', slot.x)
      .attr('y', slot.y)
      .attr('text-anchor', slot.anchor)
      .text(it.text);
  }
}

/** Reserve marker boxes so labels avoid covering points. */
export function markerBoxes(pts: { x: number; y: number }[], r = 5) {
  return pts.map((p) => ({ x0: p.x - r, y0: p.y - r, x1: p.x + r, y1: p.y + r }));
}

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const DUR = () => (reduced() ? 0 : 650);

/** Run `cb` once, the first time `el` scrolls into view (used for entry animations). */
export function onVisible(el: Element, cb: () => void, threshold = 0.25): void {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        cb();
      }
    },
    { threshold },
  );
  io.observe(el);
}

/** Hide a chart until it scrolls into view, then replay its entry animation. */
export function animateOnView(el: HTMLElement, chart: { update: () => void }): void {
  if (reduced() || !('IntersectionObserver' in window)) return;
  el.classList.add('an-pending');
  onVisible(el, () => {
    el.classList.remove('an-pending');
    chart.update();
  }, 0.2);
}
