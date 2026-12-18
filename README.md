# Evan Inrig — personal site

A small, editable React + TypeScript site with a shared reading layout, resume
content, project pages, writing, personal-page placeholders, and reusable templates.

## Run

```sh
npm ci
npm run dev
```

Use Node.js 22.12+; Node 24 is recommended. This download excludes `node_modules`
and macOS metadata. Install fresh dependencies on your own computer.

## Edit

Start with **[docs/EDITING.md](docs/EDITING.md)** for a file-by-file guide,
copyable templates, and instructions for adding pages. See `#/templates` in the
site for live article, project, and simple-page examples.

Content lives in `src/content/`. The four jobs retain the resume’s original
titles, dates, and bullets. Other personal content is visibly marked as placeholder.
The supplied resume is available at `public/resume.pdf`.

## Build

```sh
npm run typecheck
npm run lint
npm run build
npm run verify
npm run preview
```

The included `dist/` is ready to host and uses the standard Vite production build.
An offline fallback, `npm run build:portable`, is also included for environments
without Vite’s native platform dependencies. See the editing guide for its scope
and limitations. `npm run preview:portable` serves either build with Node.

## Design

Styled to match [Ben Congdon’s site](https://benjamincongdon.me/), using its verified
Merriweather fonts, light/dark palette, homepage grid, spacing, and link treatments.
Fonts are hosted locally with their license. Your content and placeholders are
preserved; the side gutters use solid colors in place of the reference artwork.
See **[docs/DESIGN.md](docs/DESIGN.md)**. Theme values live in `src/index.css`.

Validation details and environment limits are recorded in [docs/VALIDATION.md](docs/VALIDATION.md).
