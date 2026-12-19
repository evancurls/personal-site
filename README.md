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

The reading list starts empty. Add books to `public/books.json` using exactly
`bookName`, `bookAuthor`, and `yearReading` (a year, `"currently reading"`, or `"to read"`).
The page groups books automatically and loads the file on refresh. See the
[book editing instructions](docs/EDITING.md#add-or-update-books) for an example.

Spotify and Steam replace Blog and Blogroll in navigation. They show listening
rankings, recent tracks, game-library stats, and playtime from private API syncs
to public JSON snapshots. The supplied account profiles are linked; live data
needs your credentials and Spotify authorization. Start with
**[docs/STATS.md](docs/STATS.md)** for connection commands and optional six-hour
refreshes on GitHub Pages or Vercel. API credentials stay outside the browser.

The background is a Three.js alpine landscape with a curved masonry viaduct,
moving train, perspective, shadows, atmosphere, and film grain. Select **View the
landscape** for a live Geneva clock, a scrollable day timeline, and time lapse. See
[docs/SCENE.md](docs/SCENE.md) for rendering research and scene sources.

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
preserved; the side gutters show an original 3D alpine railway scene.
See **[docs/DESIGN.md](docs/DESIGN.md)**. Theme values live in `src/index.css`.

Validation details and environment limits are recorded in [docs/VALIDATION.md](docs/VALIDATION.md).
