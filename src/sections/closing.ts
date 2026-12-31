// 09 · Limitations & ethics, Cite (BibTeX), footer.
import { h } from '../lib/dom';
import { sectionHead } from '../lib/section';
import { CODE_URL } from './hero';

export const BIBTEX = `@inproceedings{fu2027defenseflywheel,
  title     = {DefenseFlywheel: Recursive Agent Harness Hardening via Attack--Defense Co-Evolution},
  author    = {Wenjie Fu and Xiaoting Qin and Jue Zhang and Qingwei Lin and Saravan Rajmohan and Qi Zhang},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027},
  url       = {https://github.com/microsoft/DefenseFlywheel}
}`;

const LIMITATIONS =
  'Although DefenseFlywheel evaluates the trade-off between attack success and legitimate task completion, aggregate utility metrics do not fully characterize false blocking or the denial of legitimate user requests. Our evaluation also does not systematically examine fairness or differential impacts across user populations and task categories. Future work should investigate these effects through more fine-grained evaluations of false-positive rates, legitimate task failures, and potential disparities across different usage contexts.';

const ETHICS = [
  'DefenseFlywheel aims to improve the security of tool-using agents while preserving their ability to complete legitimate tasks. Its attack-evolution component nevertheless creates a dual-use risk: generated strategies and payloads could be repurposed to attack systems beyond the evaluation setting. Responsible use requires authorization for the systems being tested and appropriate controls on access to attack artifacts. Any dissemination of generated payloads, harness code, or execution traces should consider misuse risks and the possibility of exposing sensitive information.',
  'Automatically generated defenses can also introduce unintended program behavior or prevent legitimate actions. Consequently, deployment requires review of executable patches, validation on representative benign and adversarial tasks, and appropriate human oversight for consequential operations. Benchmark attack-success and task-completion rates capture only part of these risks; deployment decisions should additionally consider the severity of potential failures, the sensitivity of the affected data, and the permissions available to the agent.',
  'All experiments were conducted in controlled sandbox settings. The evaluation did not access any real personal information, and the simulated accounts and entities used in our experiments were synthetic.',
];

const RELEASE =
  'To reduce misuse risks and protect sensitive information, the release excludes offensive tooling, sensitive attack-generation prompts, generated attack-payload corpora, internal assets, credentials, and proprietary model information, while retaining defense-side components and evaluation interfaces.';

export function mountClosing(cite: HTMLElement, footer: HTMLElement): void {
  // ---- cite + compact responsible-research note ----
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
  const ethicsBox = h(
    'div',
    { class: 'ethics-box' },
    h(
      'p',
      {},
      h('strong', {}, 'Responsible research. '),
      'All experiments ran in controlled sandboxes with synthetic data, and attack examples on this page are schematic. The public release (',
      h('a', { href: CODE_URL, target: '_blank', rel: 'noopener' }, 'github.com/microsoft/DefenseFlywheel'),
      ') excludes offensive tooling and payload corpora.',
    ),
    h(
      'details',
      { class: 'drawer' },
      h('summary', {}, 'Read full limitations, ethics & release statement'),
      h(
        'div',
        { class: 'drawer-body ethics-full' },
        h('h4', {}, 'Limitations'),
        h('p', {}, LIMITATIONS),
        h('h4', {}, 'Ethics statement'),
        ...ETHICS.map((p) => h('p', {}, p)),
        h('h4', {}, 'Release scope'),
        h('p', {}, RELEASE),
      ),
    ),
  );

  const cw = h('div', { class: 'wrap' });
  cw.append(
    sectionHead('cite', '06', 'Cite', 'BibTeX & responsible research'),
    h('div', { class: 'bib-card' }, h('div', { class: 'bib-bar' }, h('span', { class: 'mono bib-file' }, 'defenseflywheel.bib'), status, copyBtn), pre),
    ethicsBox,
  );
  cite.append(cw);

  // ---- footer ----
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
