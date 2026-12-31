import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

// Only figures actually referenced by the built site are kept in dist/figures/.
// Source assets in public/figures/ remain untouched in the repository.
const KEEP_FIGURES = new Set(['image.png']);

function pruneUnusedFigures(): Plugin {
  let outDir = 'dist';
  return {
    name: 'prune-unused-figures',
    apply: 'build',
    configResolved(cfg) {
      outDir = path.resolve(cfg.root, cfg.build.outDir);
    },
    closeBundle() {
      const figDir = path.join(outDir, 'figures');
      if (!fs.existsSync(figDir)) return;
      for (const entry of fs.readdirSync(figDir)) {
        if (!KEEP_FIGURES.has(entry)) {
          fs.rmSync(path.join(figDir, entry), { recursive: true, force: true });
        }
      }
    },
  };
}

// GitHub Pages project sites live under https://<user>.github.io/<repo>/.
// Set BASE_PATH=/<repo>/ at build time (the deploy workflow does this automatically).
// Default './' produces relative asset URLs that work from any sub-path.
export default defineConfig({
  base: process.env.BASE_PATH ?? './',
  plugins: [pruneUnusedFigures()],
  build: { target: 'es2020', outDir: 'dist', assetsInlineLimit: 0 },
  server: { port: 5173 },
  preview: { port: 4173 },
});
