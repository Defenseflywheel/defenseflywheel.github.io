// Flywheel ring motif: attack arc (crimson) + defense arc (teal) around a frozen core.
const NS = 'http://www.w3.org/2000/svg';

function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${x0.toFixed(2)},${y0.toFixed(2)}A${r},${r} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
}

/** Polar annular sector (radial wedge) between radii rIn..rOut and angles a0..a1. */
function wedge(cx: number, cy: number, rIn: number, rOut: number, a0: number, a1: number): string {
  const pt = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${pt(rIn, a0)}L${pt(rOut, a0)}A${rOut.toFixed(2)},${rOut.toFixed(2)} 0 ${large} 1 ${pt(rOut, a1)}L${pt(rIn, a1)}A${rIn.toFixed(2)},${rIn.toFixed(2)} 0 ${large} 0 ${pt(rIn, a0)}Z`;
}

/** Small logo mark (used in the top bar). */
export function flywheelLogo(): SVGSVGElement {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <g fill="none" stroke-width="3.6" stroke-linecap="round">
      <path d="${arc(16, 16, 12, -Math.PI / 2 + 0.25, Math.PI / 2 - 0.25)}" style="stroke:var(--atk)"/>
      <path d="${arc(16, 16, 12, Math.PI / 2 + 0.25, (3 * Math.PI) / 2 - 0.25)}" style="stroke:var(--def)"/>
    </g>
    <path d="M27.2 12.2l1.6 3.8-3.9-1.2z" style="fill:var(--atk)"/>
    <path d="M4.8 19.8l-1.6-3.8 3.9 1.2z" style="fill:var(--def)"/>
    <circle cx="16" cy="16" r="4.2" style="fill:var(--ink)"/>`;
  return svg;
}

export { arc, wedge };
