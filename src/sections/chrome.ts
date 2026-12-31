// Top bar (logo, section nav with active highlight, theme toggle) + reading progress.
import { h } from '../lib/dom';
import { flywheelLogo } from '../lib/flywheel';
import { toggleTheme } from '../lib/theme';

const NAV: [string, string][] = [
  ['method', 'Method'],
  ['coevolution', 'Co-evolution'],
  ['results', 'Results'],
  ['generalization', 'Transfer'],
  ['ablations', 'Ablations'],
  ['case-studies', 'Case studies'],
  ['cost', 'Cost'],
  ['related', 'Related'],
  ['cite', 'Cite'],
];

const sun = `<svg class="theme-light-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>`;
const moon = `<svg class="theme-dark-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>`;

export function mountChrome(bar: HTMLElement): void {
  const brand = h('a', { class: 'brand', href: '#top', 'aria-label': 'DefenseFlywheel — back to top' }, flywheelLogo(), 'DefenseFlywheel');
  const links = NAV.map(([id, label]) => h('a', { href: `#${id}`, 'data-target': id }, label));
  const nav = h('nav', { class: 'topnav', 'aria-label': 'Sections' }, links);
  const themeBtn = h('button', {
    class: 'icon-btn',
    type: 'button',
    'aria-label': 'Toggle light/dark theme',
    title: 'Toggle light/dark theme',
    html: sun + moon,
  });
  themeBtn.addEventListener('click', toggleTheme);
  bar.append(brand, nav, themeBtn);

  // Active section highlight.
  const sections = NAV.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
  const visible = new Map<string, number>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
      let best = '';
      let bestTop = Infinity;
      for (const s of sections) {
        if ((visible.get(s.id) ?? 0) > 0) {
          const top = Math.abs(s.getBoundingClientRect().top);
          if (top < bestTop) {
            bestTop = top;
            best = s.id;
          }
        }
      }
      links.forEach((a) => {
        const on = a.dataset.target === best;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: [0, 0.01] },
  );
  sections.forEach((s) => io.observe(s));

  // Scroll progress + bar border.
  const progress = document.querySelector('.progress') as HTMLElement;
  let raf = 0;
  const onScroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      progress.style.transform = `scaleX(${p})`;
      bar.classList.toggle('scrolled', window.scrollY > 8);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
