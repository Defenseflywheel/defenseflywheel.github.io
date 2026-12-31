// Shared Pareto scatter visual system used by both 02 · Core results and
// 03 · Generalization (Unseen suites). Single source of truth for defense
// family colors/shapes, interactive pill legends, Pareto envelope geometry,
// collision-avoiding labels, and hover axis coordinate guides.
import * as d3 from 'd3';
import { h } from './dom';
import type { Sel } from './chart';

// Keep d3-transition prototype patch in production bundles.
if (typeof d3.transition !== 'function') console.warn('[pareto] d3-transition missing');

export const animDur = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600;

/**
 * Compute tight, clean per-tab axis domains so every model/suite/metric tab
 * fills the plot proportionally without dead whitespace on the right or top/bottom.
 */
export function computeScatterDomains(pts: { x: number; y: number }[]): {
  xDomain: [0, number];
  yDomain: [number, number];
} {
  const rawXMax = d3.max(pts, (p) => p.x) ?? 10;
  let xUpper: number;
  if (rawXMax <= 8) {
    xUpper = Math.max(5, Math.ceil(rawXMax * 1.04));
  } else if (rawXMax <= 18) {
    xUpper = Math.ceil((rawXMax * 1.04) / 2) * 2;
  } else {
    xUpper = Math.ceil((rawXMax * 1.04) / 5) * 5;
  }

  const rawYMin = d3.min(pts, (p) => p.y) ?? 0;
  const rawYMax = d3.max(pts, (p) => p.y) ?? 100;
  let yLow = rawYMin <= 12 ? 0 : Math.max(0, Math.floor((rawYMin - 2.5) / 10) * 10);
  let yHigh = Math.min(100, Math.ceil((rawYMax + 2.5) / 10) * 10);
  if (yHigh - yLow < 20) {
    const mid = (yLow + yHigh) / 2;
    yLow = Math.max(0, Math.floor((mid - 10) / 10) * 10);
    yHigh = Math.min(100, yLow + 20);
    if (yHigh - yLow < 20) yLow = Math.max(0, yHigh - 20);
  }

  return { xDomain: [0, xUpper], yDomain: [yLow, yHigh] };
}

export type MarkerShape = 'star' | 'circle' | 'hexagon' | 'square' | 'triangle' | 'diamond';

export interface FamilyStyle {
  color: string;
  shape: MarkerShape;
  hollow: boolean;
  isOurs?: boolean;
}

export const FAMILY_ORDER = [
  'Behavior validation',
  'Tool-access control',
  'Content detection',
  'Prompt-based',
] as const;

const FAMILY_MAP: Record<string, FamilyStyle> = {
  DefenseFlywheel: { color: 'var(--def)', shape: 'star', hollow: false, isOurs: true },
  'No Defense': { color: 'var(--fam-none)', shape: 'circle', hollow: true },
  'Behavior validation': { color: 'var(--fam-behavior)', shape: 'hexagon', hollow: false },
  'Tool-access control': { color: 'var(--fam-tool)', shape: 'square', hollow: false },
  'Content detection': { color: 'var(--fam-content)', shape: 'triangle', hollow: false },
  'Prompt-based': { color: 'var(--fam-prompt)', shape: 'diamond', hollow: false },
};

const FALLBACK_STYLES: FamilyStyle[] = [
  FAMILY_MAP['Behavior validation'],
  FAMILY_MAP['Tool-access control'],
  FAMILY_MAP['Content detection'],
  FAMILY_MAP['Prompt-based'],
];

export function getFamilyStyle(family: string, index = 0): FamilyStyle {
  return FAMILY_MAP[family] ?? FALLBACK_STYLES[Math.abs(index) % FALLBACK_STYLES.length];
}

/** Crisp custom geometric SVG path centered at (0, 0). */
export function markerPath(shape: MarkerShape, r: number): string {
  const f = (n: number) => n.toFixed(2);
  switch (shape) {
    case 'star': {
      const rIn = r * 0.44;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : rIn;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        pts.push(`${i === 0 ? 'M' : 'L'}${f(Math.cos(a) * rad)},${f(Math.sin(a) * rad)}`);
      }
      return `${pts.join('')}Z`;
    }
    case 'circle':
      return `M${f(-r)},0A${f(r)},${f(r)} 0 1,0 ${f(r)},0A${f(r)},${f(r)} 0 1,0 ${f(-r)},0Z`;
    case 'hexagon': {
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        pts.push(`${i === 0 ? 'M' : 'L'}${f(Math.cos(a) * r)},${f(Math.sin(a) * r)}`);
      }
      return `${pts.join('')}Z`;
    }
    case 'square': {
      const s = r * 0.86;
      const c = s * 0.3;
      return [
        `M${f(-s + c)},${f(-s)}`,
        `H${f(s - c)}Q${f(s)},${f(-s)} ${f(s)},${f(-s + c)}`,
        `V${f(s - c)}Q${f(s)},${f(s)} ${f(s - c)},${f(s)}`,
        `H${f(-s + c)}Q${f(-s)},${f(s)} ${f(-s)},${f(s - c)}`,
        `V${f(-s + c)}Q${f(-s)},${f(-s)} ${f(-s + c)},${f(-s)}Z`,
      ].join('');
    }
    case 'triangle': {
      const dy = r * 0.14;
      const topY = -r * 1.04 + dy;
      const botY = r * 0.68 + dy;
      const halfW = r * 0.96;
      return `M0,${f(topY)}L${f(halfW)},${f(botY)}L${f(-halfW)},${f(botY)}Z`;
    }
    case 'diamond': {
      const rx = r * 0.92;
      const ry = r * 1.06;
      return `M0,${f(-ry)}L${f(rx)},0L0,${f(ry)}L${f(-rx)},0Z`;
    }
  }
}

export function plotMarkerRadius(shape: MarkerShape, ours = false): number {
  if (ours) return 11.5;
  switch (shape) {
    case 'circle':
      return 6.4;
    case 'square':
      return 6.6;
    case 'hexagon':
      return 7.3;
    case 'triangle':
      return 7.5;
    case 'diamond':
      return 7.4;
    default:
      return 7.2;
  }
}

/** Inline SVG marker glyph matching the plot symbol styling. */
export function familyGlyphSvg(family: string, px = 16): HTMLSpanElement {
  const st = getFamilyStyle(family);
  const r = st.isOurs ? 7.4 : st.shape === 'circle' ? 5.2 : 5.6;
  const path = markerPath(st.shape, r);
  const inner = st.hollow
    ? `<path d="${path}" fill="var(--bg-elev)" stroke="${st.color}" stroke-width="2.1"/><circle r="1.5" fill="${st.color}"/>`
    : `<path d="${path}" fill="${st.color}" stroke="var(--bg-elev)" stroke-width="1.15"/>`;
  return h('span', {
    class: 'sym',
    html: `<svg viewBox="-9 -9 18 18" width="${px}" height="${px}" aria-hidden="true">${inner}</svg>`,
  });
}

function paretoSwatchSvg(): HTMLSpanElement {
  return h('span', {
    class: 'sym sym-pareto',
    html: `<svg viewBox="0 0 24 14" width="24" height="14" aria-hidden="true">
      <path d="M2,12 V4 H22 V12 Z" fill="var(--pareto)" opacity="0.16"/>
      <path d="M2,12 V4 H15" fill="none" stroke="var(--pareto)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16,4 H22" fill="none" stroke="var(--pareto)" stroke-width="2" stroke-dasharray="3 2.5" stroke-linecap="round" opacity="0.85"/>
    </svg>`,
  });
}

/** Interactive pill-chip legend shared by Core results and Unseen suites. */
export function buildFamilyLegend(opts: {
  families: string[];
  hidden: Set<string>;
  onToggle: (family: string) => void;
  onHover?: (family: string | null) => void;
}): HTMLElement {
  const { families, hidden, onToggle, onHover } = opts;
  const wrap = h('div', { class: 'legend fam-legend', role: 'list', 'aria-label': 'Defense families and Pareto frontier' });

  const bindHover = (el: HTMLElement, fam: string) => {
    if (!onHover) return;
    el.addEventListener('pointerenter', () => onHover(fam));
    el.addEventListener('pointerleave', () => onHover(null));
    el.addEventListener('focus', () => onHover(fam));
    el.addEventListener('blur', () => onHover(null));
  };

  if (families.includes('DefenseFlywheel')) {
    const item = h('span', { class: 'fam-chip is-ours', role: 'listitem', tabindex: 0 }, familyGlyphSvg('DefenseFlywheel', 16), 'DefenseFlywheel');
    bindHover(item, 'DefenseFlywheel');
    wrap.append(item);
  }
  if (families.includes('No Defense')) {
    const item = h('span', { class: 'fam-chip is-none', role: 'listitem', tabindex: 0 }, familyGlyphSvg('No Defense', 15), 'No Defense');
    bindHover(item, 'No Defense');
    wrap.append(item);
  }

  const orderedOthers = [
    ...FAMILY_ORDER.filter((f) => families.includes(f)),
    ...families.filter((f) => f !== 'DefenseFlywheel' && f !== 'No Defense' && !(FAMILY_ORDER as readonly string[]).includes(f)),
  ];

  for (const fam of orderedOthers) {
    const st = getFamilyStyle(fam);
    const btn = h(
      'button',
      {
        type: 'button',
        class: 'fam-chip is-toggle',
        role: 'listitem',
        'aria-pressed': String(!hidden.has(fam)),
        title: `Show or hide ${fam}`,
        style: `--chip-c:${st.color}`,
      },
      familyGlyphSvg(fam, 15),
      fam,
    );
    btn.addEventListener('click', () => {
      if (hidden.has(fam)) hidden.delete(fam);
      else hidden.add(fam);
      btn.setAttribute('aria-pressed', String(!hidden.has(fam)));
      if (hidden.has(fam)) onHover?.(null);
      onToggle(fam);
    });
    bindHover(btn, fam);
    wrap.append(btn);
  }

  wrap.append(h('span', { class: 'fam-chip is-pareto', role: 'listitem' }, paretoSwatchSvg(), 'Pareto frontier'));
  return wrap;
}

let uidSeq = 0;
export const nextUid = () => `pf${++uidSeq}`;

/** Soft top-left radial glow, clean plot frame, 0% reference hairline, and top-margin "↖ Better" pill. */
export function renderPlotBackdrop(opts: {
  defs: Sel<SVGDefsElement>;
  uid: string;
  g: Sel<SVGGElement>;
  width: number;
  height: number;
  xZeroPx: number;
  betterLabel?: string;
}): void {
  const { defs, uid, g, width, height, xZeroPx, betterLabel = '↖ Better' } = opts;

  // Clip ideal glow strictly inside the plot frame
  defs.append('clipPath').attr('id', `${uid}-plot`).append('rect').attr('x', 0).attr('y', 0).attr('width', width).attr('height', height);

  const grad = defs
    .append('radialGradient')
    .attr('id', `${uid}-ideal`)
    .attr('cx', '0%')
    .attr('cy', '0%')
    .attr('r', '52%')
    .attr('gradientUnits', 'objectBoundingBox');
  grad.append('stop').attr('offset', '0%').attr('stop-color', 'var(--def)').attr('stop-opacity', 0.11);
  grad.append('stop').attr('offset', '55%').attr('stop-color', 'var(--def)').attr('stop-opacity', 0.035);
  grad.append('stop').attr('offset', '100%').attr('stop-color', 'var(--def)').attr('stop-opacity', 0);

  const bg = g.append('g').attr('class', 'pareto-backdrop');
  bg.append('rect')
    .attr('class', 'plot-ideal-glow')
    .attr('x', 0)
    .attr('y', 0)
    .attr('width', width)
    .attr('height', height)
    .attr('clip-path', `url(#${uid}-plot)`)
    .attr('fill', `url(#${uid}-ideal)`);

  bg.append('rect').attr('class', 'plot-frame').attr('x', 0).attr('y', 0).attr('width', width).attr('height', height);

  if (xZeroPx > 2 && xZeroPx < width - 2) {
    bg.append('line').attr('class', 'zero-rule').attr('x1', xZeroPx).attr('x2', xZeroPx).attr('y1', 0).attr('y2', height);
  }

  // Top-margin "↖ Better" pill — sits outside the data area so high-BUR stars never collide with it.
  const pillW = Math.max(66, betterLabel.length * 6.4 + 16);
  const tag = bg.append('g').attr('class', 'pareto-better-tag').attr('transform', 'translate(0,-20)');
  tag.append('rect').attr('class', 'pareto-better-bg').attr('x', 0).attr('y', 0).attr('width', pillW).attr('height', 16).attr('rx', 8);
  tag.append('text').attr('class', 'pareto-better-txt').attr('x', pillW / 2).attr('y', 11.2).attr('text-anchor', 'middle').text(betterLabel);
}

/** Filter x-axis ticks so adjacent ticks stay readable on sqrt scales & narrow widths. */
export function readableTicks(scale: d3.ScaleContinuousNumeric<number, number>, desiredCount: number, minGapPx = 32): number[] {
  const raw = scale.ticks(desiredCount);
  const out: number[] = [];
  for (const t of raw) {
    if (out.length === 0 || Math.abs(scale(t) - scale(out[out.length - 1])) >= minGapPx) {
      out.push(t);
    }
  }
  return out;
}

export interface HorizSegment {
  x0: number;
  x1: number;
  y: number;
  isCore: boolean;
}

/**
 * Render a prominent empirical Pareto frontier envelope for (minimize x, maximize y):
 * - subtle dominated-region warm gradient wash
 * - luminous one-sided inner glow ribbon clipped strictly to the dominated lower-right side
 * - crisp dashed extensions down from leftmost frontier point & right from highest frontier point
 * - bold vivid solid staircase connecting frontier points
 */
export function renderParetoFrontier(opts: {
  defs: Sel<SVGDefsElement>;
  uid: string;
  g: Sel<SVGGElement>;
  frontPts: { x: number; y: number }[];
  width: number;
  height: number;
  animateDur?: number;
}): { segments: HorizSegment[] } {
  const { defs, uid, g, frontPts, width, height, animateDur = 0 } = opts;
  if (!frontPts.length) return { segments: [] };

  const f = (n: number) => n.toFixed(1);
  const first = frontPts[0];
  const last = frontPts[frontPts.length - 1];

  const segments: HorizSegment[] = [];
  let coreSteps = '';
  for (let i = 1; i < frontPts.length; i++) {
    const prev = frontPts[i - 1];
    const cur = frontPts[i];
    coreSteps += `H${f(cur.x)}V${f(cur.y)}`;
    if (cur.x - prev.x > 1) {
      segments.push({ x0: prev.x, x1: cur.x, y: prev.y, isCore: true });
    }
  }
  if (width - last.x > 1) {
    segments.push({ x0: last.x, x1: width, y: last.y, isCore: false });
  }

  const downTailPath = `M${f(first.x)},${f(height)}V${f(first.y)}`;
  const corePath = frontPts.length >= 2 ? `M${f(first.x)},${f(first.y)}${coreSteps}` : '';
  const rightTailPath = `M${f(last.x)},${f(last.y)}H${f(width)}`;
  const fullPath = `M${f(first.x)},${f(height)}V${f(first.y)}${coreSteps}H${f(width)}`;
  const domPolygonPath = `${fullPath}V${f(height)}Z`;

  defs.append('clipPath').attr('id', `${uid}-dom`).append('path').attr('d', domPolygonPath);

  const washGrad = defs
    .append('linearGradient')
    .attr('id', `${uid}-wash`)
    .attr('x1', '0%')
    .attr('y1', '0%')
    .attr('x2', '68%')
    .attr('y2', '85%');
  washGrad.append('stop').attr('offset', '0%').attr('stop-color', 'var(--pareto)').attr('stop-opacity', 0.085);
  washGrad.append('stop').attr('offset', '45%').attr('stop-color', 'var(--pareto)').attr('stop-opacity', 0.025);
  washGrad.append('stop').attr('offset', '100%').attr('stop-color', 'var(--pareto)').attr('stop-opacity', 0);

  const layer = g.append('g').attr('class', 'pareto-layer');

  const washEl = layer.append('path').attr('class', 'pareto-wash').attr('d', domPolygonPath).attr('fill', `url(#${uid}-wash)`);

  // One-sided inner glow ribbon hugging ONLY the dominated side of the frontier
  const ribbonG = layer.append('g').attr('clip-path', `url(#${uid}-dom)`);
  ribbonG.append('path').attr('class', 'pareto-ribbon-outer').attr('d', fullPath);
  ribbonG.append('path').attr('class', 'pareto-ribbon-inner').attr('d', fullPath);

  if (animateDur > 0) {
    washEl
      .attr('opacity', 0)
      .transition()
      .delay(animateDur * 0.25)
      .duration(Math.round(animateDur * 0.65))
      .attr('opacity', 1);
    ribbonG
      .attr('opacity', 0)
      .transition()
      .delay(animateDur * 0.25)
      .duration(Math.round(animateDur * 0.65))
      .attr('opacity', 1);
  }

  // Dashed envelope tails
  const extPaths = layer
    .append('g')
    .attr('class', 'pareto-ext-g')
    .selectAll('path')
    .data([downTailPath, rightTailPath])
    .join('path')
    .attr('class', 'pareto-ext')
    .attr('d', (d) => d);

  if (animateDur > 0) {
    extPaths.attr('opacity', 0).transition().delay(animateDur * 0.45).duration(260).attr('opacity', 0.82);
  }

  // Bold solid core staircase
  if (corePath) {
    const coreEl = layer.append('path').attr('class', 'pareto-core').attr('d', corePath);
    if (animateDur > 0) {
      const len = (coreEl.node() as SVGPathElement | null)?.getTotalLength?.() ?? 0;
      if (len > 0) {
        coreEl
          .attr('stroke-dasharray', `${len} ${len}`)
          .attr('stroke-dashoffset', len)
          .transition()
          .duration(animateDur)
          .ease(d3.easeCubicOut)
          .attr('stroke-dashoffset', 0)
          .on('end', function () {
            d3.select(this).attr('stroke-dasharray', null);
          });
      }
    }
  }

  return { segments };
}

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface LabelInput {
  key: string;
  px: number;
  py: number;
  text: string;
  ours: boolean;
  onFront: boolean;
  isNone?: boolean;
}

export interface PlacedLabel extends LabelInput {
  lx: number;
  ly: number;
  anchor: 'start' | 'end' | 'middle';
  leader: boolean;
  box: Box;
}

function overlapArea(a: Box, b: Box, pad = 0): number {
  const ox = Math.min(a.x1 + pad, b.x1 + pad) - Math.max(a.x0 - pad, b.x0 - pad);
  const oy = Math.min(a.y1 + pad, b.y1 + pad) - Math.max(a.y0 - pad, b.y0 - pad);
  return ox > 0 && oy > 0 ? ox * oy : 0;
}

const LABEL_CANDS: [number, number, 'start' | 'end' | 'middle'][] = [
  [13, 4, 'start'],
  [-13, 4, 'end'],
  [11, -12, 'start'],
  [11, 19, 'start'],
  [-11, -12, 'end'],
  [-11, 19, 'end'],
  [0, -16, 'middle'],
  [0, 24, 'middle'],
  [18, -20, 'start'],
  [18, 27, 'start'],
  [22, 16, 'start'],
  [28, 12, 'start'],
  [14, 34, 'start'],
  [14, -28, 'start'],
  [-18, -20, 'end'],
  [-18, 27, 'end'],
  [24, 4, 'start'],
  [-24, 4, 'end'],
  [0, -30, 'middle'],
  [0, 36, 'middle'],
  [28, -28, 'start'],
  [28, 35, 'start'],
  [34, 30, 'start'],
  [26, -34, 'start'],
  [-28, -28, 'end'],
  [-28, 35, 'end'],
  [40, -12, 'start'],
  [40, 20, 'start'],
  [46, 8, 'start'],
  [46, 26, 'start'],
  [-40, -12, 'end'],
  [-40, 20, 'end'],
  [0, -44, 'middle'],
  [0, 50, 'middle'],
  [54, -20, 'start'],
  [54, 32, 'start'],
];

/** Greedy collision-avoiding label placement with hairline leader support. */
export function placeScatterLabels(
  items: LabelInput[],
  width: number,
  height: number,
  frontierSegments: HorizSegment[] = [],
): { labels: PlacedLabel[]; occupied: Box[] } {
  const placed: Box[] = [];
  const pri = (it: LabelInput) => (it.ours ? 0 : it.onFront ? 1 : it.isNone ? 2 : 3);
  const order = [...items].sort((a, b) => pri(a) - pri(b) || a.py - b.py);
  const out: PlacedLabel[] = [];

  for (const it of order) {
    const w = it.text.length * (it.ours ? 7.6 : it.onFront ? 6.9 : 6.6) + 8;
    const minDist = it.ours ? 15 : it.onFront ? 13 : 11;
    let best: PlacedLabel | null = null;
    let bestScore = Infinity;

    for (let ci = 0; ci < LABEL_CANDS.length; ci++) {
      let [dx, dy, anchor] = LABEL_CANDS[ci];
      // Nudge close slots outward slightly for the larger hero star / frontier rings
      if (ci < 2) dx = dx > 0 ? Math.max(dx, minDist) : Math.min(dx, -minDist);
      const lx = it.px + dx;
      const ly = it.py + dy;
      const x0 = anchor === 'start' ? lx : anchor === 'end' ? lx - w : lx - w / 2;
      const box: Box = { x0, y0: ly - 11, x1: x0 + w, y1: ly + 3 };

      let score = Math.hypot(dx, dy) * 0.35 + ci * 0.25;
      if (box.x0 < 3) score += 10000 + (3 - box.x0) * 50;
      if (box.x1 > width - 3) score += 10000 + (box.x1 - (width - 3)) * 50;
      if (box.y0 < 3) score += 10000 + (3 - box.y0) * 50;
      if (box.y1 > height - 3) score += 10000 + (box.y1 - (height - 3)) * 50;

      for (const b of placed) {
        const oa = overlapArea(box, b, 2);
        if (oa > 0) score += 500 + oa * 5;
      }
      for (const o of items) {
        const pr = o.ours ? 14 : o.onFront ? 10.5 : 8.5;
        const pb: Box = { x0: o.px - pr, y0: o.py - pr, x1: o.px + pr, y1: o.py + pr };
        const oa = overlapArea(box, pb, 2);
        if (oa > 0) score += 420 + oa * 5;
      }
      for (const seg of frontierSegments) {
        const sb: Box = { x0: seg.x0, y0: seg.y - 2, x1: seg.x1, y1: seg.y + 2 };
        if (overlapArea(box, sb, 1) > 0) score += 45;
      }

      if (score < bestScore) {
        bestScore = score;
        best = { ...it, lx, ly, anchor, leader: Math.hypot(dx, dy) > 22, box };
      }
      if (score < 12) break;
    }
    if (best) {
      placed.push(best.box);
      out.push(best);
    }
  }

  const markerBoxes: Box[] = items.map((o) => {
    const pr = o.ours ? 15 : o.onFront ? 11 : 9;
    return { x0: o.px - pr, y0: o.py - pr, x1: o.px + pr, y1: o.py + pr };
  });
  return { labels: out, occupied: [...placed, ...markerBoxes] };
}

/** Place a crisp inline "Pareto frontier" pill on the clearest horizontal frontier span. */
export function placeFrontierBadge(opts: {
  g: Sel<SVGGElement>;
  segments: HorizSegment[];
  width: number;
  height: number;
  avoid: Box[];
  delay?: number;
}): void {
  const { g, segments, width, height, avoid, delay = 0 } = opts;
  if (width < 340 || !segments.length) return;

  const badgeW = 92;
  const badgeH = 17;
  // Prefer a wide core segment (>= 128px); otherwise rank by segment length (incl. right tail)
  const sorted = [...segments]
    .filter((s) => s.x1 - s.x0 >= badgeW + 12)
    .sort((a, b) => {
      const aPref = a.isCore && a.x1 - a.x0 >= 128 ? 1 : 0;
      const bPref = b.isCore && b.x1 - b.x0 >= 128 ? 1 : 0;
      return bPref - aPref || b.x1 - b.x0 - (a.x1 - a.x0);
    });

  let chosen: { x: number; y: number } | null = null;
  outer: for (const seg of sorted) {
    const span = seg.x1 - seg.x0;
    const fracs = [0.55, 0.45, 0.68, 0.35, 0.78, 0.25];
    const yOffsets = [-(badgeH + 5), 6]; // prefer just above the frontier, fallback just below
    for (const yOff of yOffsets) {
      const by = seg.y + yOff;
      if (by < 4 || by + badgeH > height - 4) continue;
      for (const fr of fracs) {
        const bx = Math.max(seg.x0 + 8, Math.min(seg.x1 - badgeW - 8, seg.x0 + span * fr - badgeW / 2));
        if (bx < 4 || bx + badgeW > width - 4) continue;
        const box: Box = { x0: bx, y0: by, x1: bx + badgeW, y1: by + badgeH };
        const hits = avoid.some((a) => overlapArea(box, a, 3) > 0);
        if (!hits) {
          chosen = { x: bx, y: by };
          break outer;
        }
      }
    }
  }

  if (!chosen) return;
  const badge = g
    .append('g')
    .attr('class', 'pareto-badge')
    .attr('transform', `translate(${chosen.x.toFixed(1)},${chosen.y.toFixed(1)})`);
  badge.append('rect').attr('class', 'pareto-badge-bg').attr('width', badgeW).attr('height', badgeH).attr('rx', badgeH / 2);
  badge
    .append('text')
    .attr('class', 'pareto-badge-txt')
    .attr('x', badgeW / 2)
    .attr('y', 11.7)
    .attr('text-anchor', 'middle')
    .text('Pareto frontier');

  if (delay > 0) {
    badge.attr('opacity', 0).transition().delay(delay).duration(220).attr('opacity', 1);
  }
}

/** Render dashed hover crosshairs + compact axis coordinate pills on X and Y axes. */
export function drawHoverGuides(opts: {
  guides: Sel<SVGGElement>;
  px: number;
  py: number;
  width: number;
  height: number;
  xVal: string;
  yVal: string;
}): void {
  const { guides, px, py, height, xVal, yVal } = opts;
  guides.selectAll('*').remove();
  guides.append('line').attr('class', 'guide').attr('x1', px).attr('x2', px).attr('y1', py).attr('y2', height);
  guides.append('line').attr('class', 'guide').attr('x1', 0).attr('x2', px).attr('y1', py).attr('y2', py);

  const xW = Math.max(36, xVal.length * 6.2 + 10);
  const xg = guides.append('g').attr('class', 'guide-pill').attr('transform', `translate(${px},${height + 4})`);
  xg.append('rect').attr('class', 'guide-pill-bg').attr('x', -xW / 2).attr('y', 0).attr('width', xW).attr('height', 16).attr('rx', 4);
  xg.append('text').attr('class', 'guide-pill-txt').attr('x', 0).attr('y', 11.3).text(xVal);

  const yW = Math.max(36, yVal.length * 6.2 + 10);
  const yg = guides.append('g').attr('class', 'guide-pill').attr('transform', `translate(${-yW - 5},${py - 8})`);
  yg.append('rect').attr('class', 'guide-pill-bg').attr('x', 0).attr('y', 0).attr('width', yW).attr('height', 16).attr('rx', 4);
  yg.append('text').attr('class', 'guide-pill-txt').attr('x', yW / 2).attr('y', 11.3).text(yVal);
}
