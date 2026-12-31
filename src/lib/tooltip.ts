// Single shared tooltip, positioned near the pointer or an anchor element.

let tipEl: HTMLDivElement | null = null;

function el(): HTMLDivElement {
  if (!tipEl) {
    tipEl = document.createElement('div');
    tipEl.className = 'tooltip';
    tipEl.setAttribute('role', 'tooltip');
    tipEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tipEl);
  }
  return tipEl;
}

export function showTip(html: string, x: number, y: number): void {
  const t = el();
  t.innerHTML = html;
  t.classList.add('on');
  const pad = 14;
  const r = t.getBoundingClientRect();
  let left = x + pad;
  let top = y + pad;
  if (left + r.width > window.innerWidth - 8) left = x - r.width - pad;
  if (top + r.height > window.innerHeight - 8) top = y - r.height - pad;
  t.style.left = `${Math.max(8, left)}px`;
  t.style.top = `${Math.max(8, top)}px`;
}

export function showTipAt(html: string, anchor: Element): void {
  const r = anchor.getBoundingClientRect();
  showTip(html, r.left + r.width / 2, r.top + r.height / 2);
}

export function hideTip(): void {
  tipEl?.classList.remove('on');
}
