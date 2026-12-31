// Light/dark theme: respects prefers-color-scheme, persisted override in localStorage.

const KEY = 'df-theme';
type Theme = 'light' | 'dark';
const listeners = new Set<(t: Theme) => void>();

export function currentTheme(): Theme {
  return (document.documentElement.dataset.theme as Theme) || 'light';
}

export function initTheme(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* storage unavailable */
  }
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = (t: Theme) => {
    document.documentElement.dataset.theme = t;
    listeners.forEach((f) => f(t));
  };
  apply(saved === 'dark' || saved === 'light' ? saved : mq.matches ? 'dark' : 'light');
  mq.addEventListener('change', (e) => {
    let s: string | null = null;
    try {
      s = localStorage.getItem(KEY);
    } catch {
      /* ignore */
    }
    if (!s) apply(e.matches ? 'dark' : 'light');
  });
}

export function toggleTheme(): void {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* ignore */
  }
  listeners.forEach((f) => f(next));
}

export function onThemeChange(f: (t: Theme) => void): void {
  listeners.add(f);
}

/** Read a CSS custom property (charts use this so they re-color on theme change). */
export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
