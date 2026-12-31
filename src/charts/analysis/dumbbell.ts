// Horizontal dumbbell chart: one row per item, "from" (reference) → "to"
// (DefenseFlywheel), plus an optional ghost comparison marker (a baseline).
import * as d3 from 'd3';
import { responsiveChart, type ChartFrame } from '../../lib/chart';
import { tt } from '../../lib/section';
import { bindTip, C, DASH, DUR, signed, starPath, symbolPath, v1 } from './common';

export interface DumbRow {
  key: string;
  label: string;
  tag?: string; // small chip after the label (e.g. "source")
  from: number;
  to: number;
  cmp?: number | null;
  emphasis?: boolean;
  groupStart?: string; // group header printed above this row
  lowerBetter?: boolean; // per-row override
  tipExtra?: [string, string][];
  note?: string;
}

export interface DumbOpts {
  label: string;
  metric: string; // asr | aur | bur | aar ...
  metricLabel: string;
  lowerBetter: boolean;
  fromName: string;
  toName: string;
  cmpName?: string;
  domain?: [number, number];
  unit?: string;
}

const metricColor = (m: string) => (m === 'asr' || m === 'aar' || m.includes('asr') ? C.atk : C.util);

export function dumbbell(container: HTMLElement, getRows: () => DumbRow[], getOpts: () => DumbOpts) {
  let animate = false;
  const ROW = 30;
  const HEAD = 24;

  const layout = () => {
    const rows = getRows();
    const groups = rows.filter((r) => r.groupStart).length;
    return { rows, height: 46 + rows.length * ROW + groups * HEAD + 8 };
  };

  const chart = responsiveChart(
    container,
    {
      height: () => layout().height,
      margin: (w) => ({ top: w < 480 ? 42 : 30, right: w < 480 ? 46 : 62, bottom: 6, left: w < 480 ? 104 : 150 }),
      label: getOpts().label,
    },
    (f: ChartFrame) => draw(f),
  );

  function draw({ svg, g, width, margin, outerWidth }: ChartFrame) {
    const o = getOpts();
    const narrow = outerWidth < 480;
    const maxChars = Math.floor((margin.left - 12) / 6.4);
    const fit = (s: string) => (narrow && s.length > maxChars ? `${s.slice(0, maxChars - 1)}…` : s);
    const { rows } = layout();
    svg.attr('aria-label', o.label);
    const unit = o.unit ?? '%';
    const x = d3
      .scaleLinear()
      .domain(o.domain ?? [0, 100])
      .range([0, width]);
    const mc = metricColor(o.metric);

    // y positions (with group headers)
    let cursor = 0;
    const ys = rows.map((r) => {
      if (r.groupStart) cursor += HEAD;
      const y = cursor + ROW / 2;
      cursor += ROW;
      return y;
    });
    const innerH = cursor;

    // top axis + grid
    const ax = g
      .append('g')
      .attr('class', 'axis axis-x')
      .call(
        d3
          .axisTop(x)
          .ticks(width < 360 ? 4 : 6)
          .tickSize(-innerH)
          .tickPadding(6)
          .tickFormat((d) => `${d}`),
      );
    ax.select('.domain').remove();
    g.append('text')
      .attr('class', 'axis-label')
      .attr('x', -margin.left + 2)
      .attr('y', narrow ? -28 : -14)
      .attr('text-anchor', 'start')
      .attr('style', `fill:${mc}`)
      .text(`${o.metricLabel} (${unit}) ${o.lowerBetter ? '↓' : '↑'}`);
    g.append('text')
      .attr('class', 'chart-note')
      .attr('x', width + margin.right - 2)
      .attr('y', narrow ? -28 : -14)
      .attr('text-anchor', 'end')
      .text('Δ');

    rows.forEach((r, i) => {
      if (!r.groupStart) return;
      g.append('text')
        .attr('class', 'an-group-label')
        .attr('x', -margin.left + 2)
        .attr('y', ys[i] - ROW / 2 - 7)
        .text(r.groupStart);
      g.append('line')
        .attr('class', 'an-group-rule')
        .attr('x1', -margin.left + 2)
        .attr('x2', width + margin.right - 2)
        .attr('y1', ys[i] - ROW / 2 - 2)
        .attr('y2', ys[i] - ROW / 2 - 2);
    });

    const row = g
      .selectAll<SVGGElement, DumbRow>('g.an-drow')
      .data(rows)
      .join('g')
      .attr('class', (d) => `an-drow${d.emphasis ? ' is-emph' : ''}`)
      .attr('transform', (_d, i) => `translate(0,${ys[i]})`)
      .attr('role', 'listitem')
      .attr('aria-label', (d) => `${d.label}: ${o.fromName} ${v1(d.from)}, ${o.toName} ${v1(d.to)}`);

    row
      .append('rect')
      .attr('class', 'an-band')
      .attr('x', -margin.left)
      .attr('width', width + margin.left + margin.right)
      .attr('y', -ROW / 2 + 1)
      .attr('height', ROW - 2)
      .attr('rx', 6);

    row
      .append('text')
      .attr('class', 'an-rlabel')
      .attr('x', -margin.left + 8)
      .attr('y', 4)
      .attr('style', (d) => (narrow && d.tag ? `fill:${C.gold}` : null))
      .text((d) => fit(d.label));
    row
      .filter((d) => !!d.tag && !narrow)
      .append('text')
      .attr('class', 'an-rtag')
      .attr('x', -margin.left + 8)
      .attr('y', 4)
      .attr('dx', (d) => d.label.length * 6.6 + 6)
      .text((d) => d.tag!);

    const dur = animate ? DUR() : 0;

    row
      .append('line')
      .attr('class', 'an-dline')
      .attr('style', `stroke:${mc};${DASH[o.metric] ? `stroke-dasharray:${DASH[o.metric]}` : ''}`)
      .attr('x1', (d) => x(d.from))
      .attr('x2', (d) => x(d.from))
      .transition()
      .duration(dur)
      .ease(d3.easeCubicOut)
      .attr('x2', (d) => x(d.to));

    row
      .filter((d) => d.cmp !== undefined && d.cmp !== null)
      .append('path')
      .attr('class', 'an-cmp')
      .attr('d', symbolPath('diamond', 58))
      .attr('style', `fill:${C.baseStrong};stroke:${C.bg};stroke-width:1`)
      .attr('transform', (d) => `translate(${x(d.cmp!)},0)`);

    row
      .append('circle')
      .attr('class', 'an-from')
      .attr('r', 5)
      .attr('cx', (d) => x(d.from))
      .attr('style', `fill:${C.bg};stroke:${C.baseStrong};stroke-width:1.8`);

    row
      .append('path')
      .attr('class', 'an-to')
      .attr('d', starPath(150))
      .attr('style', `fill:${C.def};stroke:${C.bg};stroke-width:1`)
      .attr('transform', (d) => `translate(${x(d.from)},0)`)
      .transition()
      .duration(dur)
      .ease(d3.easeCubicOut)
      .attr('transform', (d) => `translate(${x(d.to)},0)`);

    row
      .append('text')
      .attr('class', 'an-delta')
      .attr('x', width + margin.right - 4)
      .attr('y', 4)
      .attr('text-anchor', 'end')
      .attr('style', (d) => {
        const delta = d.to - d.from;
        const lb = d.lowerBetter ?? o.lowerBetter;
        const good = lb ? delta < 0 : delta > 0;
        return `fill:${Math.abs(delta) < 1e-9 ? C.ink3 : good ? C.def : C.atk}`;
      })
      .text((d) => signed(d.to - d.from));

    bindTip(row, (d) => {
      const rowsTT: [string, string][] = [
        [o.fromName, `${v1(d.from)}${unit}`],
        [o.toName, `${v1(d.to)}${unit}`],
      ];
      if (d.cmp !== undefined && d.cmp !== null && o.cmpName) rowsTT.push([o.cmpName, `${v1(d.cmp)}${unit}`]);
      rowsTT.push(['Δ', `${signed(d.to - d.from)} pp`]);
      return tt(`${d.label}${d.tag ? ` (${d.tag})` : ''} · ${o.metricLabel}`, [...rowsTT, ...(d.tipExtra ?? [])], d.note);
    });

    animate = false;
  }

  return {
    update() {
      animate = true;
      chart.redraw();
    },
    redraw: chart.redraw,
  };
}
