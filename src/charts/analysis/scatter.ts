// ASR (x, lower is better) vs utility (y, higher is better) trade-off scatter
// sharing the unified family palette, Pareto envelope, label placement, and hover guides.
import * as d3 from 'd3';
import { axisLabel, axisLeft, paretoFront, responsiveChart, type ChartFrame } from '../../lib/chart';
import {
  animDur,
  computeScatterDomains,
  drawHoverGuides,
  getFamilyStyle,
  markerPath,
  nextUid,
  placeFrontierBadge,
  placeScatterLabels,
  plotMarkerRadius,
  readableTicks,
  renderParetoFrontier,
  renderPlotBackdrop,
} from '../../lib/pareto';
import { tt } from '../../lib/section';
import { hideTip, showTip, showTipAt } from '../../lib/tooltip';
import { signed, v1 } from './common';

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
  scale?: 'linear' | 'sqrt';
}

export function scatter(container: HTMLElement, getPts: () => ScPt[], getOpts: () => ScOpts) {
  container.classList.add('pareto-surface');
  let prev = new Map<string, [number, number]>();
  let animate = false;
  let hoveredName: string | null = null;
  let hoveredFamily: string | null = null;
  let applyDimFn: () => void = () => {};

  const chart = responsiveChart(
    container,
    {
      height: (w) => Math.round(Math.min(450, Math.max(320, w * 0.56))),
      margin: (w) => ({ top: 28, right: w < 480 ? 14 : 24, bottom: 48, left: 52 }),
      label: getOpts().label,
    },
    (f) => draw(f),
  );

  function draw({ svg, g, width, height }: ChartFrame) {
    const pts = getPts();
    const o = getOpts();
    const scaleMode = o.scale ?? 'linear';
    svg.attr('aria-label', o.label);

    const defs = svg.append('defs');
    const uid = nextUid();
    const padL = 18;
    const padR = 18;
    const padT = 18;
    const padB = 14;

    const { xDomain, yDomain } = computeScatterDomains(pts);
    const x = (scaleMode === 'sqrt' ? d3.scaleSqrt() : d3.scaleLinear())
      .domain(xDomain)
      .range([padL, width - padR]);
    const y = d3
      .scaleLinear()
      .domain(yDomain)
      .range([height - padB, padT]);

    // 1. Backdrop (soft radial ideal-corner glow, subtle frame, 0% rule, top-margin ↖ Better pill)
    renderPlotBackdrop({ defs, uid, g, width, height, xZeroPx: x(0), betterLabel: '↖ Better' });

    // 2. Axes & soft gridlines
    axisLeft(g, y, width, 5);
    const xTicks = readableTicks(x, width < 420 ? 5 : 7, 36);
    const axb = g
      .append('g')
      .attr('class', 'axis axis-x')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).tickValues(xTicks).tickSize(-height).tickPadding(8));
    axb.select('.domain').remove();

    axisLabel(g, `${o.xLabel} (%) ↓`, width / 2, height + 39);
    axisLabel(g, `${o.yLabel} (%) ↑`, -40, height / 2, true);

    // 3. Empirical Pareto frontier envelope (supports 1-point, 2-point, and multi-point frontiers)
    const front =
      o.frontier === 'flags'
        ? pts.filter((p) => p.flag).sort((a, b) => a.x - b.x || b.y - a.y)
        : paretoFront(pts, (p) => p.x, (p) => p.y);
    const frontSet = new Set(front);
    const dur = animate ? animDur() : 0;

    const { segments } = renderParetoFrontier({
      defs,
      uid,
      g,
      frontPts: front.map((p) => ({ x: x(p.x), y: y(p.y) })),
      width,
      height,
      animateDur: dur,
    });

    // 4. Hover guide layer
    const guides = g.append('g').attr('class', 'an-guides');

    // 5. Collision-avoiding labels with hairline leaders
    const placed = placeScatterLabels(
      pts.map((p) => ({
        key: p.name,
        px: x(p.x),
        py: y(p.y),
        text: p.name,
        ours: p.ours,
        onFront: frontSet.has(p),
        isNone: p.family === 'No Defense',
      })),
      width,
      height,
      segments,
    );
    const labels = placed.labels.map((L) => ({ ...L, p: pts.find((q) => q.name === L.key)! }));

    const leaderG = g.append('g').attr('class', 'an-leaders');
    if (dur) leaderG.attr('opacity', 0).transition().delay(dur * 0.72).duration(200).attr('opacity', 1);
    const leaderSel = leaderG
      .selectAll<SVGLineElement, (typeof labels)[number]>('line.pt-leader')
      .data(labels.filter((d) => d.leader))
      .join('line')
      .attr('class', 'pt-leader')
      .attr('x1', (d) => d.px)
      .attr('y1', (d) => d.py)
      .attr('x2', (d) => Math.max(d.box.x0, Math.min(d.box.x1, d.px)))
      .attr('y2', (d) => Math.max(d.box.y0, Math.min(d.box.y1, d.py)));

    // 6. Data markers (z-ordered: No Defense -> dominated -> frontier -> DefenseFlywheel on top)
    const ours = pts.find((p) => p.ours);
    const zRank = (p: ScPt) => (p.ours ? 3 : frontSet.has(p) ? 2 : p.family === 'No Defense' ? 0 : 1);
    const order = [...pts].sort((a, b) => zRank(a) - zRank(b));

    const nodes = g
      .append('g')
      .selectAll<SVGGElement, ScPt>('g.pt')
      .data(order, (d) => d.name)
      .join('g')
      .attr('class', (d) => `pt${d.ours ? ' ours' : ''}${frontSet.has(d) ? ' is-front' : ''}`)
      .attr('transform', (d) => {
        const p = animate ? prev.get(d.name) : undefined;
        return `translate(${p ? p[0] : x(d.x)},${p ? p[1] : y(d.y)})`;
      })
      .attr('tabindex', 0)
      .attr('role', 'button')
      .attr('aria-label', (d) => `${d.name} (${d.family}): ${o.xLabel} ${v1(d.x)}%, ${o.yLabel} ${v1(d.y)}%`);

    nodes.each(function (d) {
      const el = d3.select(this);
      const st = getFamilyStyle(d.family);
      const r = plotMarkerRadius(st.shape, d.ours);
      const onFront = frontSet.has(d);

      if (d.ours) {
        el.append('circle').attr('class', 'pt-halo-ours').attr('r', 17.5);
        el.append('circle').attr('class', 'pt-halo-ours-ring').attr('r', 13.5);
      } else if (onFront) {
        el.append('circle').attr('class', 'pt-halo-front').attr('r', 10.6);
      }

      const symG = el.append('g').attr('class', 'pt-sym');
      symG
        .append('path')
        .attr('d', markerPath(st.shape, r))
        .attr(
          'style',
          st.hollow
            ? `fill:var(--bg-elev);stroke:${st.color};stroke-width:2.4`
            : `fill:${st.color};stroke:var(--bg-elev);stroke-width:${d.ours ? 2 : 1.7}`,
        );
      if (st.hollow) {
        symG.append('circle').attr('r', 1.8).attr('style', `fill:${st.color}`);
      }
      el.append('circle').attr('r', 15).attr('class', 'p-hit');
    });

    if (dur) {
      nodes
        .filter((d) => prev.has(d.name))
        .transition()
        .duration(dur)
        .ease(d3.easeCubicInOut)
        .attr('transform', (d) => `translate(${x(d.x)},${y(d.y)})`);
      nodes
        .filter((d) => !prev.has(d.name))
        .attr('opacity', 0)
        .transition()
        .duration(260)
        .attr('opacity', 1);
    }

    // 7. Labels
    const labelG = g.append('g').attr('class', 'an-labels');
    if (dur) labelG.attr('opacity', 0).transition().delay(dur * 0.72).duration(200).attr('opacity', 1);
    const textSel = labelG
      .selectAll<SVGTextElement, (typeof labels)[number]>('text.pt-label')
      .data(labels)
      .join('text')
      .attr('class', (d) => `pt-label${d.p.ours ? ' ours' : ''}${frontSet.has(d.p) ? ' is-front' : ''}`)
      .attr('x', (d) => d.lx)
      .attr('y', (d) => d.ly)
      .attr('text-anchor', (d) => d.anchor)
      .text((d) => d.p.name);

    // 8. Inline "Pareto frontier" badge
    placeFrontierBadge({ g, segments, width, height, avoid: placed.occupied, delay: dur ? dur * 0.75 : 0 });

    const applyDim = () => {
      const dimPoint = (p: ScPt) => {
        if (hoveredName) return p.name !== hoveredName;
        if (hoveredFamily) return p.family !== hoveredFamily;
        return false;
      };
      nodes.classed('dim', (n) => dimPoint(n));
      textSel.classed('dim', (n) => dimPoint(n.p));
      leaderSel.classed('dim', (n) => dimPoint(n.p));
    };
    applyDimFn = applyDim;

    const tipHtml = (d: ScPt) => {
      const rows: [string, string][] = [
        [`${o.xLabel} ↓`, `${v1(d.x)}%`],
        [`${o.yLabel} ↑`, `${v1(d.y)}%`],
      ];
      if (ours && !d.ours) {
        rows.push([`Δ${o.xLabel} vs DefenseFlywheel`, `${signed(d.x - ours.x)} pp`]);
        rows.push([`Δ${o.yLabel} vs DefenseFlywheel`, `${signed(d.y - ours.y)} pp`]);
      }
      const onFront = frontSet.has(d);
      return tt(d.name, rows, `${d.family}${onFront ? ' · on Pareto frontier' : ''}`);
    };
    const show = (d: ScPt) => {
      hoveredName = d.name;
      drawHoverGuides({
        guides,
        px: x(d.x),
        py: y(d.y),
        width,
        height,
        xVal: `${v1(d.x)}%`,
        yVal: `${v1(d.y)}%`,
      });
      applyDim();
    };
    const hide = () => {
      hoveredName = null;
      guides.selectAll('*').remove();
      applyDim();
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

    applyDim();
    prev = new Map(pts.map((p) => [p.name, [x(p.x), y(p.y)]]));
    animate = false;
  }

  return {
    update() {
      animate = true;
      chart.redraw();
    },
    highlightFamily(fam: string | null) {
      hoveredFamily = fam;
      applyDimFn();
    },
  };
}
