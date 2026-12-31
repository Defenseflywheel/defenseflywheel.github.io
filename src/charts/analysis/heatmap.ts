// Matrix heatmap with row/column hover highlight and keyboard navigation.
// Intensity is encoded with fill-opacity over a CSS-variable fill, so the
// chart re-colors with the theme without a redraw.
import * as d3 from 'd3';
import { responsiveChart, type ChartFrame } from '../../lib/chart';
import { hideTip, showTip, showTipAt } from '../../lib/tooltip';
import { C, DUR, type Css } from './common';

export interface HeatOpts {
  label: string;
  rows: string[];
  cols: string[];
  values: number[][];
  color: Css;
  higherIsWorse: boolean;
  diag: (ri: number, ci: number) => boolean;
  refRow?: number;
  meanCol?: number;
  rowTitle: string;
  colTitle: string;
  tip: (ri: number, ci: number) => string;
}

export function heatmap(container: HTMLElement, getOpts: () => HeatOpts) {
  let animate = false;
  let active: [number, number] = [-1, -1];
  const left = (w: number) => (w < 520 ? 74 : 124);
  const geom = (w: number) => {
    const o = getOpts();
    const inner = w - left(w) - 4;
    const gapC = o.meanCol !== undefined ? 8 : 0;
    const cw = (inner - gapC) / o.cols.length;
    const ch = Math.max(26, Math.min(40, cw * 0.62));
    return { cw, ch, gapC, gapR: o.refRow !== undefined ? 7 : 0 };
  };
  const chart = responsiveChart(
    container,
    {
      height: (w) => {
        const { ch, gapR } = geom(w);
        return 56 + ch * getOpts().rows.length + gapR + 6;
      },
      margin: (w) => ({ top: 56, right: 4, bottom: 6, left: left(w) }),
      label: getOpts().label,
    },
    (f) => draw(f),
  );

  function draw({ svg, g, outerWidth, margin }: ChartFrame) {
    const o = getOpts();
    svg.attr('aria-label', o.label);
    const { cw, ch, gapC, gapR } = geom(outerWidth);
    const narrow = outerWidth < 520;
    const cx = (ci: number) => ci * cw + (o.meanCol !== undefined && ci >= o.meanCol ? gapC : 0);
    const cy = (ri: number) => ri * ch + (o.refRow !== undefined && ri > o.refRow ? gapR : 0);
    const flat = o.values.flat();
    const op = d3
      .scaleLinear()
      .domain(d3.extent(flat) as [number, number])
      .range(o.higherIsWorse ? [0.05, 0.9] : [0.05, 0.9])
      .clamp(true);

    // titles
    g.append('text')
      .attr('class', 'an-hm-title')
      .attr('x', 0)
      .attr('y', -42)
      .text(`${o.colTitle} →`);
    g.append('text')
      .attr('class', 'an-hm-title')
      .attr('x', -margin.left + 2)
      .attr('y', narrow ? -42 : -8)
      .attr('dy', narrow ? 14 : 0)
      .text(`${o.rowTitle} ↓`);

    const colL = g
      .selectAll('text.an-hm-col')
      .data(o.cols)
      .join('text')
      .attr('class', 'an-hm-col')
      .attr('x', (_c, ci) => cx(ci) + cw / 2)
      .attr('y', -8)
      .attr('text-anchor', narrow ? 'start' : 'middle')
      .attr('transform', (_c, ci) => (narrow ? `rotate(-35 ${cx(ci) + cw / 2} -8)` : null))
      .text((c) => c);
    const rowL = g
      .selectAll('text.an-hm-row')
      .data(o.rows)
      .join('text')
      .attr('class', 'an-hm-row')
      .attr('x', -8)
      .attr('y', (_r, ri) => cy(ri) + ch / 2 + 4)
      .attr('text-anchor', 'end')
      .text((r) => r);

    type Cell = { ri: number; ci: number; v: number };
    const cells: Cell[] = o.values.flatMap((row, ri) => row.map((v, ci) => ({ ri, ci, v })));
    const grid = g
      .append('g')
      .attr('class', 'an-hm-cells')
      .attr('tabindex', 0)
      .attr('role', 'grid')
      .attr('aria-label', `${o.label}. Use arrow keys to move between cells.`);
    const cell = grid
      .selectAll<SVGGElement, Cell>('g.an-hm-cell')
      .data(cells)
      .join('g')
      .attr('class', 'an-hm-cell')
      .attr('transform', (d) => `translate(${cx(d.ci)},${cy(d.ri)})`);
    const dur = animate ? DUR() : 0;
    cell
      .append('rect')
      .attr('x', 1)
      .attr('y', 1)
      .attr('width', cw - 2)
      .attr('height', ch - 2)
      .attr('rx', 3)
      .attr('style', `fill:${o.color}`)
      .attr('fill-opacity', (d) => (dur ? 0 : op(d.v)))
      .transition()
      .duration(dur)
      .delay((d) => (dur ? (d.ri + d.ci) * 25 : 0))
      .attr('fill-opacity', (d) => op(d.v));
    cell
      .filter((d) => o.refRow === d.ri)
      .append('rect')
      .attr('class', 'an-hm-ref')
      .attr('x', 1)
      .attr('y', 1)
      .attr('width', cw - 2)
      .attr('height', ch - 2)
      .attr('rx', 3);
    cell
      .filter((d) => o.diag(d.ri, d.ci))
      .append('rect')
      .attr('class', 'an-hm-diag')
      .attr('x', 1.5)
      .attr('y', 1.5)
      .attr('width', cw - 3)
      .attr('height', ch - 3)
      .attr('rx', 3);
    cell
      .append('text')
      .attr('class', 'an-hm-val')
      .attr('x', cw / 2)
      .attr('y', ch / 2 + 4)
      .attr('text-anchor', 'middle')
      .attr('style', (d) => `fill:${op(d.v) > 0.55 ? 'var(--bg-elev)' : C.ink};font-size:${cw < 40 ? 9.5 : 11.5}px`)
      .text((d) => d.v.toFixed(1));

    const focusRing = grid.append('rect').attr('class', 'an-hm-focus').attr('width', cw).attr('height', ch).attr('rx', 4).style('display', 'none');

    const highlight = (ri: number, ci: number) => {
      cell.classed('dim', (d) => d.ri !== ri && d.ci !== ci);
      rowL.classed('on', (_r, i) => i === ri);
      colL.classed('on', (_c, i) => i === ci);
    };
    const clear = () => {
      cell.classed('dim', false);
      rowL.classed('on', false);
      colL.classed('on', false);
      focusRing.style('display', 'none');
      hideTip();
    };
    cell
      .on('pointerenter pointermove', (ev: PointerEvent, d) => {
        highlight(d.ri, d.ci);
        showTip(o.tip(d.ri, d.ci), ev.clientX, ev.clientY);
      })
      .on('pointerleave', clear);

    const focusCell = (ri: number, ci: number) => {
      active = [ri, ci];
      highlight(ri, ci);
      focusRing.style('display', null).attr('x', cx(ci)).attr('y', cy(ri));
      showTipAt(o.tip(ri, ci), focusRing.node()!);
    };
    grid
      .on('focus', () => focusCell(Math.max(0, active[0]), Math.max(0, active[1])))
      .on('blur', clear)
      .on('keydown', (ev: KeyboardEvent) => {
        const [ri, ci] = active;
        const R = o.rows.length;
        const K = o.cols.length;
        const m: Record<string, [number, number]> = {
          ArrowUp: [-1, 0],
          ArrowDown: [1, 0],
          ArrowLeft: [0, -1],
          ArrowRight: [0, 1],
        };
        const d = m[ev.key];
        if (!d) return;
        ev.preventDefault();
        focusCell(Math.min(R - 1, Math.max(0, ri + d[0])), Math.min(K - 1, Math.max(0, ci + d[1])));
      });
    animate = false;
  }
  return {
    update() {
      animate = true;
      chart.redraw();
    },
  };
}
