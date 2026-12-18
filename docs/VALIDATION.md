# Validation

Checked December 18, 2026.

## Passed

- `npm run build`: TypeScript checks and the standard Vite production build.
- `npm run lint`: ESLint.
- `npm run build:portable`: portable production fallback.
- `npm run verify`: 17 rendered page/template variants, one H1 per variant,
  internal links, resume facts, placeholder labels, PDF byte equality, production
  assets, local font files, license inclusion, and HTTP status/content types.
- The verifier now accepts both Vite's hashed assets and the portable build.
- Browser review of the homepage, project detail, and experience page.
- Responsive overflow checks at 390px, 769px, 1024px, and 1280px.
- Locally loaded Merriweather, dark-mode colors, and desktop homepage geometry.
- Search button and Ctrl+/ opening, input focus, filtering, no-result message,
  Escape closing, and navigation between home and detail pages.
- No browser console errors or warnings during the review.

## Scope

The reference's actual styles and font assets were accessible in this session.
The light palette was checked against its CSS; screenshots were reviewed in dark
mode. The reference illustration is replaced by solid backdrop colors. The
existing photo and personal-copy placeholders remain marked.

The final `dist/` output uses the standard Vite production build.
The portable build remains available for systems without Vite's native binaries.
In the restricted sandbox, preview servers and HTTP checks require permission to
listen on local ports; these checks passed with that access.

## Recheck locally

```sh
npm ci
npm run lint
npm run build
npm run verify
npm run preview
```

For the portable fallback, run `npm run build:portable`, `npm run verify`, and
`npm run preview:portable`. Both builds include the locally hosted fonts and
their license.
