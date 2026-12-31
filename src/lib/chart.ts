// Shared chart scaffolding: responsive SVGs that redraw on resize,
// theme-aware via CSS custom properties (no redraw needed on theme toggle).
import * as d3 from 'd3';

// d3's package.json declares sideEffects:false, which can let the bundler drop
// d3-transition's selection.prototype patch. Referencing an export keeps it.
export const ensureTransition = d3.transition;

export type Sel<T extends d3.BaseType = SVGSVGElement> = d3.Selection<T, unknown, null, undefined>;

export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ChartFrame {
  svg: Sel;
  g: Sel<SVGGElement>;
  width: number; // inner width
  height: number; // inner height
  outerWidth: number;
  margin: Margin;
}

/**
 * Mount a responsive chart. `draw` is called on first layout and whenever the
 * container width changes. Height may be a number or a function of width.
 */
export function responsiveChart(
  container: HTMLElement,
  opts: { height: number | ((w: number) => number); margin: Margin | ((w: number) => Margin); label: string },
  draw: (f: ChartFrame) => void,
): { redraw: () => void } {
  container.classList.add('chart');
  let lastW = -1;
  const render = () => {
    const outerWidth = Math.max(280, Math.floor(container.clientWidth));
    lastW = outerWidth;
    const margin = typeof opts.margin === 'function' ? opts.margin(outerWidth) : opts.margin;
    const outerHeight = typeof opts.height === 'function' ? opts.height(outerWidth) : opts.height;
    d3.select(container).selectAll('svg.chart-svg').remove();
    const svg = d3
      .select(container)
      .append('svg')
      .attr('class', 'chart-svg')
      .attr('width', outerWidth)
      .attr('height', outerHeight)
      .attr('viewBox', `0 0 ${outerWidth} ${outerHeight}`)
      .attr('role', 'img')
      .attr('aria-label', opts.label) as unknown as Sel;
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
    draw({
      svg,
      g,
      width: outerWidth - margin.left - margin.right,
      height: outerHeight - margin.top - margin.bottom,
      outerWidth,
      margin,
    });
  };
  const ro = new ResizeObserver(() => {
    const w = Math.floor(container.clientWidth);
    if (Math.abs(w - lastW) > 2) render();
  });
  ro.observe(container);
  render();
  return { redraw: render };
}

/** Styled axes: hairline domain, muted ticks, optional grid. */
export function axisLeft(g: Sel<SVGGElement>, y: d3.AxisScale<d3.NumberValue>, width: number, ticks = 5, fmt?: (v: number) => string) {
  const ax = g
    .append('g')
    .attr('class', 'axis axis-y')
    .call(
      d3
        .axisLeft(y)
        .ticks(ticks)
        .tickSize(-width)
        .tickPadding(8)
        .tickFormat((d) => (fmt ? fmt(+d) : String(d))),
    );
  ax.select('.domain').remove();
  return ax;
}

export function axisBottom(
  g: Sel<SVGGElement>,
  x: d3.AxisScale<d3.NumberValue> | d3.AxisScale<string>,
  height: number,
  opts: { ticks?: number; grid?: boolean; fmt?: (v: never) => string } = {},
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const axis = d3.axisBottom(x as any).tickPadding(8);
  if (opts.ticks) axis.ticks(opts.ticks);
  if (opts.grid) axis.tickSize(-height);
  else axis.tickSize(4);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (opts.fmt) axis.tickFormat(opts.fmt as any);
  const ax = g.append('g').attr('class', `axis axis-x${opts.grid ? '' : ' no-grid'}`).attr('transform', `translate(0,${height})`).call(axis);
  return ax;
}

export function axisLabel(g: Sel<SVGGElement>, text: string, x: number, y: number, rotate = false, anchor = 'middle') {
  return g
    .append('text')
    .attr('class', 'axis-label')
    .attr('x', rotate ? -y : x)
    .attr('y', rotate ? x : y)
    .attr('transform', rotate ? 'rotate(-90)' : null)
    .attr('text-anchor', anchor)
    .text(text);
}

/** Staircase empirical Pareto frontier for (minimize x, maximize y). Returns points sorted by x. */
export function paretoFront<T>(pts: T[], x: (d: T) => number, y: (d: T) => number): T[] {
  const sorted = [...pts].sort((a, b) => x(a) - x(b) || y(b) - y(a));
  const front: T[] = [];
  let best = -Infinity;
  for (const p of sorted) {
    if (y(p) > best) {
      front.push(p);
      best = y(p);
    }
  }
  return front;
}

/** Path string for a staircase through frontier points (minimize x, maximize y). */
export function stairPath(front: { x: number; y: number }[]): string {
  if (!front.length) return '';
  let d = `M${front[0].x},${front[0].y}`;
  for (let i = 1; i < front.length; i++) {
    d += `H${front[i].x}V${front[i].y}`;
  }
  return d;
}

export const fmt1 = (v: number) => v.toFixed(1);

/** Animate a numeric text from a to b (respects reduced motion). */
export function countTo(el: Element, to: number, digits = 1, ms = 900, from = 0) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    el.textContent = to.toFixed(digits);
    return;
  }
  const start = performance.now();
  const ease = d3.easeCubicOut;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    el.textContent = (from + (to - from) * ease(t)).toFixed(digits);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
