import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/base.css';
import './styles/layout.css';
import './styles/sections.css';
import './styles/analysis.css';

import { initTheme } from './lib/theme';
import { mountChrome } from './sections/chrome';
import { mountHero } from './sections/hero';
import { mountMethod } from './sections/method';
import { mountCoevolution } from './sections/coevolution';
import { mountResults } from './sections/results';
import { mountGeneralization } from './sections/generalization';
import { mountAblations } from './sections/ablations';
import { mountCaseStudies } from './sections/casestudies';
import { mountCost } from './sections/cost';
import { mountRelated } from './sections/related';
import { mountClosing } from './sections/closing';

initTheme();

const byId = (id: string) => document.getElementById(id) as HTMLElement;

const mounts: [string, (el: HTMLElement) => void][] = [
  ['top', mountHero],
  ['method', mountMethod],
  ['coevolution', mountCoevolution],
  ['results', mountResults],
  ['generalization', mountGeneralization],
  ['ablations', mountAblations],
  ['case-studies', mountCaseStudies],
  ['cost', mountCost],
  ['related', mountRelated],
  ['responsible', (el) => mountClosing(el, byId('cite'), byId('footer'))],
];

for (const [id, mount] of mounts) {
  try {
    mount(byId(id));
  } catch (err) {
    // One broken figure must never take down the whole page.
    console.error(`[defenseflywheel] failed to mount #${id}`, err);
  }
}

mountChrome(byId('topbar'));

// Honor deep links once content exists.
if (location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  target?.scrollIntoView();
}
