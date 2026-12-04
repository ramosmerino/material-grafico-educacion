# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

100% client-side web app (React 19 + TypeScript + Vite) for kindergarten teachers to create printable graphic material. The first tool is a diploma generator (single or whole class). There is no backend, no external services and no auth. Images, names and templates stay in the browser (IndexedDB). The UI and README are in Spanish.

## Commands

```bash
npm install
npm run dev       # Vite dev server
npm run build     # tsc --noEmit && vite build (output in dist/)
npm run preview   # serve dist/ (the offline/PWA service worker only works against a build)
npm test          # vitest run (all tests); single file: npx vitest run src/diplomas/__tests__/students.test.ts
npm run test:watch
```

There is no linter. `npm run build` also type-checks (tests included). CI runs `npm test` before building.

## Standing rules for new features

- Every new feature ships with unit tests (`src/**/__tests__/*.test.ts`). Canvas is not available in vitest's node environment: keep logic pure and test it with fake contexts (see `render.test.ts`).
- Every new feature gets steps in the guided tour (see below).
- The audience is non-technical educators: plain Spanish, few options per screen, clear labels, no jargon.
- Every tour step shows a footer link «¿No entiendes …? Haz click aquí» to the FAQ (`src/help/`, hash route `#/ayuda/<tema>`, opened in a new tab so work isn't lost). Map each new step's `data-tour` target to a topic in `src/help/stepHelp.ts` (add a topic in `topics.ts` if needed); a test fails if a step has no mapping.
- Everything must run 100% client-side.
- One commit per feature.


## Architecture

Tools (tabs) registered in `src/core/tools.ts`: `diplomas/`, `cards/` (reuses the diploma editor with custom-text fields), `puzzles/` (word search and maze), `calligraphy/`, `posters/`. All tools stay mounted (hidden) so switching tabs never loses work.

Shared building blocks in `src/core/`: `Sheet` (`sheet.ts`: pages that know how to render themselves on a canvas, scaling by `canvas.width / sheet.width` so preview and export match), `SheetWorkspace` (preview + page navigation), `ExportBar` (PDF/PNG/ZIP via `sheetExport.ts` and the dependency-free `pdf.ts`), `Step`, `Choice` (large option buttons), `history.ts`/`useHistory.ts` (undo/redo), `tour.ts`/`tourSteps.ts`/`TourButton` (guided tours). Tour steps are found with `findVisibleTarget` because several tools reuse the same `data-tour` names.

Pure logic (layouts, generators, geometry) is kept apart from canvas drawing so it can be unit-tested; drawing is tested with fake 2D contexts.

- **Tool registry**: `src/core/tools.ts` lists tools as `{ id, label, icon, component }`. Adding a new tool (tab) means adding one entry there. `src/App.tsx` renders the tabs from it. `src/core/fonts.ts` handles fonts, which are bundled via `@fontsource` (no CDN).
- **Diplomas tool** (`src/diplomas/`), organized as a pipeline:
  - `types.ts` and `defaults.ts`: template and field model.
  - `render/renderDiploma.ts`: the single canvas render engine, including text fitting (long names shrink the font down to a minimum, and a warning is raised if they still don't fit). **Both the editor preview and the export use this same engine**, so rendering changes affect both.
  - `storage/db.ts`: IndexedDB persistence for templates.
  - `generation/`: parses the student list (one name per line) and `generateBatch.ts` renders asynchronously with progress.
  - `export/`: PNG, ZIP (JSZip) and a dependency-free PDF writer (`pdf.ts`, one A4 page per diploma, JPEG embedded, orientation follows the template). File names are built in `filenames.ts` (`diploma-nombre-apellido.png`).
  - `components/`: UI. `DiplomasTool` is the flow: design (`Editor`, `EditorCanvas`, `PropertiesPanel`, `TemplateStart`) → data (`GenerationData`) → generate (`GenerateSection`) → results (`Gallery`).
- **Field coordinates are relative (0–1)** to the template's original image size, so layouts are resolution-independent. Export uses the template's native resolution (A4 at 300 dpi for "from scratch" templates).
- **Persistence rule**: opening a template uses its saved year. The suggested current year applies only to new templates, and edits persist only on an explicit "Guardar".
- **PWA**: `public/sw.js` is a minimal cache-first service worker for same-origin GET requests. Bump the `CACHE` name when changing cached asset behavior. `vite.config.ts` uses `base: './'` so the build works from any path.
- **Guided tour**: `src/diplomas/tour.ts` uses driver.js and targets elements by `data-tour="..."` attributes placed in the components. Steps whose element isn't visible are skipped, so the tour adapts to the current screen. When adding a button or input worth explaining, add a `data-tour` attribute and an entry in `STEPS`.
- **Deploy**: `.github/workflows/deploy.yml` publishes `dist/` to GitHub Pages on push to `main`. CI runs `npm ci`, so `package-lock.json` must resolve from `registry.npmjs.org` (not the internal Autodesk registry, which GitHub runners can't reach).
