import { defineConfig } from 'vite';

// GitHub Pages project sites live under https://<user>.github.io/<repo>/.
// Set BASE_PATH=/<repo>/ at build time (the deploy workflow does this automatically).
// Default './' produces relative asset URLs that work from any sub-path.
export default defineConfig({
  base: process.env.BASE_PATH ?? './',
  build: { target: 'es2020', outDir: 'dist', assetsInlineLimit: 0 },
  server: { port: 5173 },
  preview: { port: 4173 },
});
