// 06 · Cite (BibTeX) and footer.
import { h } from '../lib/dom';
import { sectionHead } from '../lib/section';

export const BIBTEX = `@inproceedings{fu2027defenseflywheel,
  title     = {DefenseFlywheel: Recursive Agent Harness Hardening via Attack--Defense Co-Evolution},
  author    = {Wenjie Fu and Xiaoting Qin and Jue Zhang and Qingwei Lin and Saravan Rajmohan and Qi Zhang},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027},
  url       = {https://github.com/microsoft/DefenseFlywheel}
}`;

export function mountClosing(cite: HTMLElement, footer: HTMLElement): void {
  const status = h('span', { class: 'copy-status', role: 'status', 'aria-live': 'polite' });
  const copyBtn = h('button', { type: 'button', class: 'btn primary copy-btn' }, 'Copy BibTeX');
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX);
      status.textContent = 'Copied to clipboard';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      status.textContent = 'Press ⌘/Ctrl+C to copy';
    }
    window.setTimeout(() => (status.textContent = ''), 2500);
  });
  const pre = h('pre', { class: 'bibtex', tabindex: 0, 'aria-label': 'BibTeX entry' }, BIBTEX);

  const cw = h('div', { class: 'wrap' });
  cw.append(
    sectionHead('cite', '06', 'Cite', 'BibTeX'),
    h('div', { class: 'bib-card' }, h('div', { class: 'bib-bar' }, h('span', { class: 'mono bib-file' }, 'defenseflywheel.bib'), status, copyBtn), pre),
  );
  cite.append(cw);

  footer.append(
    h(
      'div',
      { class: 'wrap' },
      h('span', {}, 'DefenseFlywheel · Peking University & Microsoft'),
      h(
        'span',
        {},
        'All figures are drawn from the paper’s reported numbers. ',
        h('a', { href: '#top' }, 'Back to top ↑'),
      ),
    ),
  );
}
