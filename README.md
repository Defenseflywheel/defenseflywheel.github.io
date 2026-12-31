# DefenseFlywheel — interactive project page

Static, interactive project page for **DefenseFlywheel: Recursive Agent Harness Hardening via Attack–Defense Co-Evolution** (ICLR 2027 manuscript). Built with Vite + TypeScript + D3; no backend, deployable to GitHub Pages.

- `DESIGN.md`: information architecture, visual language and the list of interactive figures.
- `content/`: paper digest and **all numbers** (`content/data/*.json`, extracted verbatim from the manuscript). The site reads every value from these files.
- `public/figures/`: paper figures converted to SVG/PNG.
- `research/design_survey.md`: survey of how pages in this domain are presented, which informed the design.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build & preview

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serves dist/ at http://localhost:4173
```

To preview exactly as GitHub Pages will serve it under a sub-path:

```bash
BASE_PATH=/defenseflywheel-page/ npm run build && npx vite preview --base /defenseflywheel-page/
```

## Deploy (GitHub Pages)

1. Push this repository to GitHub (default branch `main`).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Each push to `main` runs `.github/workflows/deploy.yml`, which automatically sets `BASE_PATH=/` for `*.github.io` user/organization root sites (published at `https://<org>.github.io/`) or `BASE_PATH=/<repo-name>/` for project sub-path sites (published at `https://<user>.github.io/<repo-name>/`).

For a custom domain on a non-`.github.io` repository, set `BASE_PATH: /` explicitly in the workflow.

The default build (`BASE_PATH` unset) uses relative asset URLs (`./`), so `dist/` also works from any static host or sub-folder.

## Updating content

- Numbers: edit/regenerate `content/data/*.json`; charts update automatically.
- Links: the paper and arXiv URLs are placeholders (`PAPER_URL` / `ARXIV_URL` in `src/sections/hero.ts`, rendered as dashed **TODO** buttons until set). Code links to `https://github.com/microsoft/DefenseFlywheel` as stated in the paper.
- BibTeX: `BIBTEX` in `src/sections/closing.ts` (venue entry should be updated once publication details are final).

## Project structure

```
src/
  main.ts            mounts each section (failures are isolated per section)
  data.ts            typed imports of content/data/*.json
  lib/               dom helpers, responsive chart scaffolding, tooltip, theme, flywheel motif
  sections/          one module per page section
  styles/            base / layout (components, chart primitives) / per-section CSS
```
