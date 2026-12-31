// Grouped bars, stacked bars and small line charts (with crosshair) used by
// the ablation and cost sections.
import * as d3 from 'd3';
import { responsiveChart, type ChartFrame } from '../../lib/chart';
import { tt } from '../../lib/section';
import { hideTip, showTip, showTipAt } from '../../lib/tooltip';
import { C, DUR, symbolPath, type Css, type Shape } from './common';

let uid = 0;
const nextId = (p: string) => `${p}-${++uid}`;

function hatchDef(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>, color: Css): string {
  const id = nextId('an-hatch');
  const p = svg
    .append('defs')
    .append('pattern')
    .attr('id', id)
    .attr('patternUnits', 'userSpaceOnUse')
    .attr('width', 6)
    .attr('height', 6)
    .attr('patternTransform', 'rotate(45)');
  p.append('rect').attr('width', 6).attr('height', 6).attr('style', `fill:${color};fill-opacity:0.18`);
  p.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 6).attr('style', `stroke:${color};stroke-width:2.4`);
  return id;
}

/* ------------------------------------------------------------------ */
/* grouped bars                                                        */
/* ------------------------------------------------------------------ */

export interface BarSeries {
  key: string;
  label: string;
  color: Css;
  opacity?: number;
  hatch?: boolean;
  ours?: boolean;
}
export interface GroupedOpts {
  label: string;
  groups: string[];
  series: BarSeries[];
  value: (gi: number, si: number) => number;
  yLabel: string;
  yColor?: Css;
  yMax?: number;
  height?: number;
  fmt?: (v: number) => string;
  groupNote?: (gi: number) => string | undefined;
  highlightGroup?: number;
}

export function groupedBars(container: HTMLElement, getOpts: () => GroupedOpts) {
  let animate = false;
  const chart = responsiveChart(
    container,
    {
      height: () => getOpts().height ?? 230,
      margin: { top: 26, right: 6, bottom: 30, left: 40 },
      label: getOpts().label,
    },
    (f) => draw(f),
  );
  function draw({ svg, g, width, height }: ChartFrame) {
    const o = getOpts();
    svg.attr('aria-label', o.label);
    const fmt = o.fmt ?? ((v: number) => v.toFixed(1));
    const x0 = d3.scaleBand<number>().domain(d3.range(o.groups.length)).range([0, width]).paddingInner(0.22).paddingOuter(0.08);
    const x1 = d3
      .scaleBand<number>()
      .domain(d3.range(o.series.length))
      .range([0, x0.bandwidth()])
      .padding(0.1);
    const yMax = o.yMax ?? 100;
    const y = d3.scaleLinear().domain([0, yMax]).range([height, 0]);
    const ay = g
      .append('g')
      .attr('class', 'axis axis-y')
      .call(d3.axisLeft(y).ticks(4).tickSize(-width).tickPadding(6));
    ay.select('.domain').remove();
    g.append('text')
      .attr('class', 'axis-label')
      .attr('x', -36)
      .attr('y', -13)
      .attr('style', o.yColor ? `fill:${o.yColor}` : null)
      .text(o.yLabel);
    g.append('line').attr('class', 'an-baseline').attr('x1', 0).attr('x2', width).attr('y1', height).attr('y2', height);

    const hatchIds = o.series.map((s) => (s.hatch ? hatchDef(svg, s.color) : ''));

    const grp = g
      .selectAll<SVGGElement, number>('g.an-bgroup')
      .data(d3.range(o.groups.length))
      .join('g')
      .attr('class', (gi) => `an-bgroup${o.highlightGroup === gi ? ' is-emph' : ''}`)
      .attr('transform', (gi) => `translate(${x0(gi)},0)`);
    grp
      .append('rect')
      .attr('class', 'an-band')
      .attr('x', -x0.step() * 0.1)
      .attr('width', x0.bandwidth() + x0.step() * 0.2)
      .attr('y', -14)
      .attr('height', height + 14)
      .attr('rx', 6);
    grp
      .append('text')
      .attr('class', 'an-xlabel')
      .attr('x', x0.bandwidth() / 2)
      .attr('y', height + 18)
      .attr('text-anchor', 'middle')
      .text((gi) => o.groups[gi]);

    const dur = animate ? DUR() : 0;
    o.series.forEach((s, si) => {
      const bars = grp
        .append('rect')
        .attr('class', 'an-bar')
        .attr('x', x1(si)!)
        .attr('width', x1.bandwidth())
        .attr('rx', 2)
        .attr('style', () => {
          const fill = s.hatch ? `url(#${hatchIds[si]})` : s.color;
          return `fill:${fill};fill-opacity:${s.hatch ? 1 : (s.opacity ?? 1)};${s.ours ? `stroke:${C.def};stroke-width:1.5` : ''}`;
        })
        .attr('y', height)
        .attr('height', 0);
      bars
        .transition()
        .duration(dur)
        .delay(dur ? si * 60 : 0)
        .ease(d3.easeCubicOut)
        .attr('y', (gi) => y(o.value(gi, si)))
        .attr('height', (gi) => height - y(o.value(gi, si)));
      if (x1.bandwidth() >= 12) {
        grp
          .filter((gi) => fmt(o.value(gi, si)).length * 5.9 <= x1.bandwidth() + x1.step() * 0.1 + 2)
          .append('text')
          .attr('class', `an-bval${s.ours ? ' ours' : ''}`)
          .attr('x', x1(si)! + x1.bandwidth() / 2)
          .attr('y', (gi) => y(o.value(gi, si)) - 4)
          .attr('text-anchor', 'middle')
          .text((gi) => fmt(o.value(gi, si)));
      }
    });

    const html = (gi: number) =>
      tt(
        o.groups[gi],
        o.series.map((s, si) => [s.label, fmt(o.value(gi, si))] as [string, string]),
        o.groupNote?.(gi),
      );
    grp
      .attr('tabindex', 0)
      .attr('aria-label', (gi) => `${o.groups[gi]}: ${o.series.map((s, si) => `${s.label} ${fmt(o.value(gi, si))}`).join(', ')}`)
      .on('pointerenter pointermove', (ev: PointerEvent, gi) => showTip(html(gi), ev.clientX, ev.clientY))
      .on('pointerleave', () => hideTip())
      .on('focus', function (_e, gi) {
        showTipAt(html(gi), this);
      })
      .on('blur', () => hideTip());
    animate = false;
  }
  return {
    update() {
      animate = true;
      chart.redraw();
    },
  };
}

/* ------------------------------------------------------------------ */
/* stacked bars (+ optional secondary line)                            */
/* ------------------------------------------------------------------ */

export interface StackPart {
  key: string;
  label: string;
  color: Css;
  opacity?: number;
  hatch?: boolean;
}
export interface StackOpts {
  label: string;
  cats: string[];
  catsShort?: string[];
  parts: StackPart[];
  value: (ci: number, key: string) => number;
  totalLabel?: (ci: number) => string;
  below?: (ci: number) => string;
  yLabel: string;
  fmt: (v: number) => string;
  tipFmt?: (v: number) => string;
  tipTotal?: (ci: number) => string;
  height?: number;
  line?: { label: string; values: number[]; color: Css; fmt: (v: number) => string; axisLabel: string };
  catNote?: (ci: number) => string | undefined;
}

export function stackedBars(container: HTMLElement, getOpts: () => StackOpts) {
  let animate = false;
  const chart = responsiveChart(
    container,
    {
      height: () => getOpts().height ?? 300,
      margin: () => ({ top: 26, right: getOpts().line ? 50 : 8, bottom: getOpts().below ? 46 : 30, left: 46 }),
      label: getOpts().label,
    },
    (f) => draw(f),
  );
  function draw({ svg, g, width, height }: ChartFrame) {
    const o = getOpts();
    svg.attr('aria-label', o.label);
    const totals = o.cats.map((_c, ci) => d3.sum(o.parts, (p) => o.value(ci, p.key)));
    const x = d3.scaleBand<number>().domain(d3.range(o.cats.length)).range([0, width]).padding(0.32);
    // with a secondary line, bars use the lower tier and the line the upper tier
    const barTop = o.line ? height * 0.34 : 0;
    const y = d3
      .scaleLinear()
      .domain([0, (d3.max(totals) ?? 1) * 1.06])
      .nice()
      .range([height, barTop]);
    const ay = g
      .append('g')
      .attr('class', 'axis axis-y')
      .call(
        d3
          .axisLeft(y)
          .ticks(o.line ? 4 : 5)
          .tickSize(-width)
          .tickPadding(6)
          .tickFormat((d) => o.fmt(+d)),
      );
    ay.select('.domain').remove();
    g.append('text').attr('class', 'axis-label').attr('x', -42).attr('y', -12).text(o.yLabel);
    const hatchIds = o.parts.map((p) => (p.hatch ? hatchDef(svg, p.color) : ''));

    const dur = animate ? DUR() : 0;
    const col = g
      .selectAll<SVGGElement, number>('g.an-scol')
      .data(d3.range(o.cats.length))
      .join('g')
      .attr('class', 'an-scol')
      .attr('transform', (ci) => `translate(${x(ci)},0)`);
    col
      .append('rect')
      .attr('class', 'an-band')
      .attr('x', -x.step() * x.padding() * 0.5)
      .attr('width', x.step())
      .attr('y', -20)
      .attr('height', height + 20)
      .attr('rx', 6);
    o.cats.forEach((_c, ci) => {
      let acc = 0;
      const c = col.filter((d) => d === ci);
      o.parts.forEach((p, pi) => {
        const v = o.value(ci, p.key);
        const y0 = acc;
        acc += v;
        c.append('rect')
          .attr('class', 'an-bar')
          .attr('x', 0)
          .attr('width', x.bandwidth())
          .attr('style', `fill:${p.hatch ? `url(#${hatchIds[pi]})` : p.color};fill-opacity:${p.hatch ? 1 : (p.opacity ?? 1)};stroke:var(--bg-elev);stroke-width:0.8`)
          .attr('y', height)
          .attr('height', 0)
          .transition()
          .duration(dur)
          .delay(dur ? ci * 70 : 0)
          .ease(d3.easeCubicOut)
          .attr('y', y(y0 + v))
          .attr('height', Math.max(0, y(y0) - y(y0 + v)));
      });
    });
    col
      .append('text')
      .attr('class', 'an-bval strong')
      .attr('style', x.step() < 58 ? 'font-size:9.5px' : null)
      .attr('x', x.bandwidth() / 2)
      .attr('y', (ci) => y(totals[ci]) - 6)
      .attr('text-anchor', 'middle')
      .text((ci) => (o.totalLabel ? o.totalLabel(ci) : o.fmt(totals[ci])));
    col
      .append('text')
      .attr('class', 'an-xlabel')
      .attr('x', x.bandwidth() / 2)
      .attr('y', height + 18)
      .attr('text-anchor', 'middle')
      .text((ci) => (o.catsShort && x.step() < 70 ? o.catsShort[ci] : o.cats[ci]));
    if (o.below) {
      const tight = x.step() < 58;
      col
        .append('text')
        .attr('class', 'an-xsub')
        .attr('x', x.bandwidth() / 2)
        .attr('y', height + 34)
        .attr('text-anchor', 'middle')
        .attr('style', tight ? 'font-size:8.5px' : null)
        .text((ci) => (tight ? o.below!(ci).replace(/^\$/, '') : o.below!(ci)));
    }

    if (o.line) {
      const L = o.line;
      const y2 = d3
        .scaleLinear()
        .domain([0, d3.max(L.values) ?? 1])
        .nice()
        .range([barTop - 26, 16]);
      const ax2 = g
        .append('g')
        .attr('class', 'axis axis-y2 no-grid')
        .attr('transform', `translate(${width},0)`)
        .call(d3.axisRight(y2).ticks(3).tickSize(3).tickPadding(4));
      ax2.select('.domain').remove();
      ax2.selectAll('text').attr('style', `fill:${L.color}`);
      g.append('text')
        .attr('class', 'axis-label')
        .attr('x', width + 46)
        .attr('y', -12)
        .attr('text-anchor', 'end')
        .attr('style', `fill:${L.color}`)
        .text(L.axisLabel);
      const cx = (ci: number) => x(ci)! + x.bandwidth() / 2;
      const path = g
        .append('path')
        .attr('class', 'an-line')
        .attr('style', `stroke:${L.color};stroke-dasharray:5 4`)
        .attr(
          'd',
          d3
            .line<number>()
            .x((_v, i) => cx(i))
            .y((v) => y2(v))(L.values) ?? '',
        );
      if (dur) path.attr('opacity', 0).transition().delay(dur).duration(300).attr('opacity', 1);
      g.append('g')
        .selectAll('path')
        .data(L.values)
        .join('path')
        .attr('d', symbolPath('diamond', 52))
        .attr('transform', (v, i) => `translate(${cx(i)},${y2(v)})`)
        .attr('style', `fill:${L.color};stroke:var(--bg-elev);stroke-width:1.2`);
      g.append('g')
        .selectAll('text')
        .data(L.values)
        .join('text')
        .attr('class', 'an-bval')
        .attr('x', (_v, i) => cx(i))
        .attr('y', (v) => y2(v) - 8)
        .attr('text-anchor', 'middle')
        .text((v) => L.fmt(v));
      g.append('line')
        .attr('class', 'an-group-rule')
        .attr('x1', 0)
        .attr('x2', width)
        .attr('y1', barTop - 14)
        .attr('y2', barTop - 14);
    }

    const tipF = o.tipFmt ?? o.fmt;
    const html = (ci: number) => {
      const rows: [string, string][] = o.parts.map((p) => [p.label, tipF(o.value(ci, p.key))]);
      rows.push(['Total', o.tipTotal ? o.tipTotal(ci) : o.totalLabel ? o.totalLabel(ci) : tipF(totals[ci])]);
      if (o.line) rows.push([o.line.label, o.line.fmt(o.line.values[ci])]);
      return tt(o.cats[ci], rows, o.catNote?.(ci));
    };
    col
      .attr('tabindex', 0)
      .attr('aria-label', (ci) => `${o.cats[ci]}: total ${o.totalLabel ? o.totalLabel(ci) : o.fmt(totals[ci])}`)
      .on('pointerenter pointermove', (ev: PointerEvent, ci) => showTip(html(ci), ev.clientX, ev.clientY))
      .on('pointerleave', () => hideTip())
      .on('focus', function (_e, ci) {
        showTipAt(html(ci), this);
      })
      .on('blur', () => hideTip());
    animate = false;
  }
  return {
    update() {
      animate = true;
      chart.redraw();
    },
  };
}

/* ------------------------------------------------------------------ */
/* small line chart with crosshair                                     */
/* ------------------------------------------------------------------ */

export interface LineSeries {
  key: string;
  label: string;
  color: Css;
  dash?: string | null;
  shape: Shape;
  hollow?: boolean;
  values: number[];
  ours?: boolean;
}
export interface LineOpts {
  label: string;
  xs: number[];
  xFmt: (x: number) => string;
  xLabel: string;
  series: LineSeries[];
  yLabel: string;
  yColor?: Css;
  yDomain?: [number, number];
  height?: number;
  fmt?: (v: number) => string;
}

export function lineChart(container: HTMLElement, getOpts: () => LineOpts) {
  let animate = false;
  const chart = responsiveChart(
    container,
    {
      height: () => getOpts().height ?? 230,
      margin: { top: 26, right: 12, bottom: 40, left: 40 },
      label: getOpts().label,
    },
    (f) => draw(f),
  );
  function draw({ svg, g, width, height }: ChartFrame) {
    const o = getOpts();
    svg.attr('aria-label', o.label);
    const fmt = o.fmt ?? ((v: number) => v.toFixed(1));
    const x = d3
      .scalePoint<number>()
      .domain(o.xs)
      .range([0, width])
      .padding(0.25);
    const y = d3
      .scaleLinear()
      .domain(o.yDomain ?? [0, 100])
      .range([height, 0]);
    const ay = g
      .append('g')
      .attr('class', 'axis axis-y')
      .call(d3.axisLeft(y).ticks(4).tickSize(-width).tickPadding(6));
    ay.select('.domain').remove();
    g.append('g')
      .attr('class', 'axis axis-x no-grid')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(x)
          .tickSize(3)
          .tickPadding(6)
          .tickFormat((d) => o.xFmt(+d)),
      );
    g.append('text')
      .attr('class', 'axis-label')
      .attr('x', width / 2)
      .attr('y', height + 34)
      .attr('text-anchor', 'middle')
      .text(o.xLabel);
    g.append('text')
      .attr('class', 'axis-label')
      .attr('x', -36)
      .attr('y', -13)
      .attr('style', o.yColor ? `fill:${o.yColor}` : null)
      .text(o.yLabel);

    const dur = animate ? DUR() * 1.3 : 0;
    const line = d3
      .line<number>()
      .x((_v, i) => x(o.xs[i])!)
      .y((v) => y(v))
      .curve(d3.curveMonotoneX);
    const order = [...o.series].sort((a, b) => Number(a.ours ?? false) - Number(b.ours ?? false));
    for (const s of order) {
      const p = g
        .append('path')
        .attr('class', 'an-line')
        .attr('style', `stroke:${s.color};stroke-width:${s.ours ? 2.4 : 1.8};${s.dash ? `stroke-dasharray:${s.dash}` : ''}`)
        .attr('d', line(s.values) ?? '');
      if (dur) {
        const len = (p.node() as SVGPathElement).getTotalLength?.() ?? 0;
        if (!s.dash) {
          p.attr('stroke-dasharray', `${len} ${len}`)
            .attr('stroke-dashoffset', len)
            .transition()
            .duration(dur)
            .ease(d3.easeCubicInOut)
            .attr('stroke-dashoffset', 0)
            .on('end', function () {
              d3.select(this).attr('stroke-dasharray', null);
            });
        } else {
          p.attr('opacity', 0).transition().duration(dur).attr('opacity', 1);
        }
      }
      g.append('g')
        .selectAll('path')
        .data(s.values)
        .join('path')
        .attr('d', symbolPath(s.shape, s.shape === 'star' ? 110 : 40))
        .attr('transform', (v, i) => `translate(${x(o.xs[i])},${y(v)})`)
        .attr(
          'style',
          s.hollow ? `fill:var(--bg-elev);stroke:${s.color};stroke-width:1.5` : `fill:${s.color};stroke:var(--bg-elev);stroke-width:1`,
        )
        .attr('opacity', dur ? 0 : 1)
        .transition()
        .delay((_v, i) => (dur ? (i / o.xs.length) * dur : 0))
        .duration(dur ? 150 : 0)
        .attr('opacity', 1);
    }

    // crosshair
    const cross = g.append('line').attr('class', 'guide').attr('y1', 0).attr('y2', height).style('display', 'none');
    const hot = g.append('g').style('display', 'none');
    let idx = -1;
    const html = (i: number) =>
      tt(
        `${o.xLabel} ${o.xFmt(o.xs[i])}`,
        o.series.map((s) => [s.label, fmt(s.values[i])] as [string, string]),
      );
    const setIdx = (i: number) => {
      idx = i;
      const xi = x(o.xs[i])!;
      cross.style('display', null).attr('x1', xi).attr('x2', xi);
      hot.style('display', null).selectAll('*').remove();
      o.series.forEach((s) =>
        hot
          .append('circle')
          .attr('cx', xi)
          .attr('cy', y(s.values[i]))
          .attr('r', 4.5)
          .attr('style', `fill:none;stroke:${s.color};stroke-width:2`),
      );
    };
    const clear = () => {
      idx = -1;
      cross.style('display', 'none');
      hot.style('display', 'none');
      hideTip();
    };
    const nearest = (mx: number) => {
      let best = 0;
      o.xs.forEach((v, i) => {
        if (Math.abs(x(v)! - mx) < Math.abs(x(o.xs[best])! - mx)) best = i;
      });
      return best;
    };
    g.append('rect')
      .attr('class', 'an-overlay')
      .attr('width', width)
      .attr('height', height)
      .attr('tabindex', 0)
      .attr('aria-label', `${o.label}. Use left and right arrow keys to step through ${o.xLabel.toLowerCase()} values.`)
      .on('pointermove pointerenter', function (ev: PointerEvent) {
        const [mx] = d3.pointer(ev, this);
        const i = nearest(mx);
        setIdx(i);
        showTip(html(i), ev.clientX, ev.clientY);
      })
      .on('pointerleave', clear)
      .on('focus', function () {
        setIdx(idx < 0 ? o.xs.length - 1 : idx);
        showTipAt(html(idx), hot.node()!.firstElementChild ?? this);
      })
      .on('blur', clear)
      .on('keydown', function (ev: KeyboardEvent) {
        if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
        ev.preventDefault();
        const n = Math.max(0, Math.min(o.xs.length - 1, idx + (ev.key === 'ArrowRight' ? 1 : -1)));
        setIdx(n);
        showTipAt(html(n), hot.node()!.firstElementChild ?? this);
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
