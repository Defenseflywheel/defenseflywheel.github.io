// ASR (x, lower is better) vs utility (y, higher is better) trade-off scatter
// with an empirical Pareto staircase. DefenseFlywheel is the teal star.
import * as d3 from 'd3';
import { paretoFront, responsiveChart, stairPath, type ChartFrame } from '../../lib/chart';
import { tt } from '../../lib/section';
import { hideTip, showTip, showTipAt } from '../../lib/tooltip';
import { C, DUR, markerBoxes, placeLabels, signed, symbolPath, v1, type LegendItem, type Shape } from './common';

export interface ScPt {
  name: string;
  family: string;
  x: number;
  y: number;
  flag?: boolean;
  ours: boolean;
}
export interface ScOpts {
  label: string;
  xLabel: string;
  yLabel: string;
  frontier: 'flags' | 'computed';
  yMetric: 'bur' | 'aur';
}

const FAMILY_SHAPES: Shape[] = ['square', 'triangle', 'diamond', 'cross', 'wye'];

/** Stable family → marker mapping (baselines in slate, distinguished by shape). */
export function familyStyle(families: string[]) {
  const others = families.filter((f) => f !== 'No Defense' && f !== 'DefenseFlywheel');
  return (family: string): { shape: Shape; hollow: boolean; color: string } => {
    if (family === 'DefenseFlywheel') return { shape: 'star', hollow: false, color: C.def };
    if (family === 'No Defense') return { shape: 'circle', hollow: true, color: C.baseStrong };
    const i = others.indexOf(family);
    return { shape: FAMILY_SHAPES[(i < 0 ? 0 : i) % FAMILY_SHAPES.length], hollow: false, color: C.base };
  };
}

export function familyLegend(families: string[]): LegendItem[] {
  const st = familyStyle(families);
  const order = ['DefenseFlywheel', 'No Defense', ...families.filter((f) => f !== 'No Defense' && f !== 'DefenseFlywheel')];
  return [
    ...order.filter((f) => families.includes(f)).map((f) => ({ label: f, ...st(f) })),
    { label: 'Pareto frontier', color: C.gold, line: null },
  ];
}

export function scatter(container: HTMLElement, getPts: () => ScPt[], getOpts: () => ScOpts) {
  let prev = new Map<string, [number, number]>();
  let animate = false;

  const chart = responsiveChart(
    container,
    {
      height: (w) => Math.round(Math.min(440, Math.max(300, w * 0.6))),
      margin: (w) => ({ top: 16, right: w < 480 ? 14 : 26, bottom: 46, left: 50 }),
      label: getOpts().label,
    },
    (f) => draw(f),
  );

  function draw({ svg, g, width, height }: ChartFrame) {
    const pts = getPts();
    const o = getOpts();
    svg.attr('aria-label', o.label);
    const fam = familyStyle([...new Set(pts.map((p) => p.family))]);
    const xMax = d3.max(pts, (p) => p.x) ?? 100;
    const yMin = d3.min(pts, (p) => p.y) ?? 0;
    const x = d3
      .scaleLinear()
      .domain([0, Math.max(5, xMax * 1.08)])
      .nice()
      .range([0, width]);
    const y = d3
      .scaleLinear()
      .domain([Math.max(0, Math.floor((yMin - 6) / 10) * 10), 100])
      .range([height, 0]);

    // ideal corner
    g.append('rect')
      .attr('class', 'ideal-zone')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', width * 0.22)
      .attr('height', height * 0.22);
    g.append('text').attr('class', 'ideal-label').attr('x', 8).attr('y', 16).text('better ↖');

    const ay = g
      .append('g')
      .attr('class', 'axis axis-y')
      .call(d3.axisLeft(y).ticks(5).tickSize(-width).tickPadding(8));
    ay.select('.domain').remove();
    const axb = g
      .append('g')
      .attr('class', 'axis axis-x')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(width < 400 ? 5 : 8)
          .tickSize(-height)
          .tickPadding(8),
      );
    axb.select('.domain').remove();
    g.append('text')
      .attr('class', 'axis-label')
      .attr('x', width / 2)
      .attr('y', height + 38)
      .attr('text-anchor', 'middle')
      .attr('style', `fill:${C.atk}`)
      .text(`${o.xLabel} (%) ↓`);
    g.append('text')
      .attr('class', 'axis-label')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', -38)
      .attr('text-anchor', 'middle')
      .attr('style', `fill:${C.util}`)
      .text(`${o.yLabel} (%) ↑`);

    // frontier
    const front =
      o.frontier === 'flags'
        ? pts.filter((p) => p.flag).sort((a, b) => a.x - b.x || b.y - a.y)
        : paretoFront(pts, (p) => p.x, (p) => p.y);
    const fpath = g
      .append('path')
      .attr('class', 'frontier')
      .attr('d', stairPath(front.map((p) => ({ x: x(p.x), y: y(p.y) }))));
    if (animate && DUR()) {
      const len = (fpath.node() as SVGPathElement).getTotalLength?.() ?? 0;
      fpath
        .attr('stroke-dasharray', `${len} ${len}`)
        .attr('stroke-dashoffset', len)
        .transition()
        .duration(DUR())
        .attr('stroke-dashoffset', 0)
        .on('end', function () {
          d3.select(this).attr('stroke-dasharray', null);
        });
    }

    const ours = pts.find((p) => p.ours);
    const guides = g.append('g').attr('class', 'an-guides').style('display', 'none');
    const gx = guides.append('line').attr('class', 'guide');
    const gy = guides.append('line').attr('class', 'guide');

    const order = [...pts].sort((a, b) => Number(a.ours) - Number(b.ours));
    const dur = animate ? DUR() : 0;
    const nodes = g
      .append('g')
      .selectAll<SVGPathElement, ScPt>('path.pt')
      .data(order, (d) => d.name)
      .join('path')
      .attr('class', 'pt')
      .attr('d', (d) => symbolPath(fam(d.family).shape, d.ours ? 230 : 78))
      .attr('style', (d) => {
        const s = fam(d.family);
        return s.hollow
          ? `fill:var(--bg-elev);stroke:${s.color};stroke-width:1.8`
          : `fill:${s.color};stroke:var(--bg-elev);stroke-width:1.2`;
      })
      .attr('transform', (d) => {
        const p = animate ? prev.get(d.name) : undefined;
        return `translate(${p ? p[0] : x(d.x)},${p ? p[1] : y(d.y)})`;
      })
      .attr('tabindex', 0)
      .attr('aria-label', (d) => `${d.name}: ${o.xLabel} ${v1(d.x)}%, ${o.yLabel} ${v1(d.y)}%`);
    nodes
      .transition()
      .duration(dur)
      .ease(d3.easeCubicInOut)
      .attr('transform', (d) => `translate(${x(d.x)},${y(d.y)})`);

    const tipHtml = (d: ScPt) => {
      const rows: [string, string][] = [
        [o.xLabel, `${v1(d.x)}%`],
        [o.yLabel, `${v1(d.y)}%`],
      ];
      if (ours && !d.ours) {
        rows.push([`Δ${o.xLabel} vs DefenseFlywheel`, `${signed(d.x - ours.x)} pp`]);
        rows.push([`Δ${o.yLabel} vs DefenseFlywheel`, `${signed(d.y - ours.y)} pp`]);
      }
      const onFront = front.includes(d);
      return tt(d.name, rows, `${d.family}${onFront ? ' · on Pareto frontier' : ''}`);
    };
    const show = (d: ScPt) => {
      guides.style('display', null);
      gx.attr('x1', x(d.x)).attr('x2', x(d.x)).attr('y1', y(d.y)).attr('y2', height);
      gy.attr('x1', 0).attr('x2', x(d.x)).attr('y1', y(d.y)).attr('y2', y(d.y));
      nodes.classed('dim', (p) => p !== d);
    };
    const hide = () => {
      guides.style('display', 'none');
      nodes.classed('dim', false);
      hideTip();
    };
    nodes
      .on('pointerenter pointermove', (ev: PointerEvent, d) => {
        show(d);
        showTip(tipHtml(d), ev.clientX, ev.clientY);
      })
      .on('pointerleave', hide)
      .on('focus', function (_e, d) {
        show(d);
        showTipAt(tipHtml(d), this);
      })
      .on('blur', hide);

    // labels (ours first, then frontier, then the rest)
    const pri = (p: ScPt) => (p.ours ? 0 : front.includes(p) ? 1 : p.family === 'No Defense' ? 2 : 3);
    const lab = [...pts].sort((a, b) => pri(a) - pri(b));
    const labelG = g.append('g').attr('class', 'an-labels');
    if (dur) labelG.attr('opacity', 0).transition().delay(dur * 0.8).duration(200).attr('opacity', 1);
    placeLabels(
      labelG,
      lab.map((p) => ({ x: x(p.x), y: y(p.y), text: p.name, cls: p.ours ? 'ours' : '', r: p.ours ? 8 : 5 })),
      { width, height },
      markerBoxes(pts.map((p) => ({ x: x(p.x), y: y(p.y) }))),
    );

    prev = new Map(pts.map((p) => [p.name, [x(p.x), y(p.y)]]));
    animate = false;
  }

  return {
    update() {
      animate = true;
      chart.redraw();
    },
  };
}
