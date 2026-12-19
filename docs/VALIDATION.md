# Validation

## Geneva scene clock and time navigation

- Performance follow-up: in the local 1280×720 browser, time-lapse median frame
  interval improved from about 34ms to 17ms. Shadow-refresh frames dropped from
  roughly 777 draw calls / 5.1 million triangles to 209–223 calls / 2.5 million
  triangles. These are local measurements, not guarantees for other hardware.
- Browser checks confirmed continuous fractional wheel input, minute keyboard
  steps, time-lapse pause/resume, independent train pause, Now, and the mobile
  layout. Automated checks additionally cover monotonic timing independent of
  frame count, hidden-tab pause/resume without a jump, and batching that preserves
  world bounds, parent movement, shared materials, and separate shadow states.

- The live Geneva clock and solar lighting use `Europe/Zurich`; no browser-local
  timezone or fixed UTC offset is used. Automated checks cover CET/CEST, midnight
  rollover, both DST boundaries (23/25-hour days), the missing spring hour, and the
  repeated autumn hour.
- Time scrubbing clamps to the selected civil day; time lapse wraps at its local
  midnight. Tests cover seasonal solar rise/set times and continuous lighting at
  every solar-elevation keyframe.
- Browser checks at 1280×720 and 361×768 confirmed the ticking live clock,
  midnight/day/evening lighting, keyboard and wheel scrubbing, time-lapse progress
  with the train paused, Now restoring live time, Escape, and focus restoration.
  No browser console errors were reported.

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

## Reading list update

- The reading page loads `books.json` at runtime, including on the portable build.
- JSON validation covers required fields, empty names/authors, years, and status.
- Fixture checks cover current books first, the To read queue next, descending
  year groups, order within each group, singular/plural counts, escaped content,
  case-insensitive status values, and empty states for all three categories.
- HTTP checks include the JSON content type and source/build data equality.
- Temporary books from the supplied screenshot were used to verify equal row
  heights (23.75px), 14px gaps, and identical author right edges on desktop.
  Phone layouts at 318px and 390px wrapped long titles and authors without
  horizontal overflow. The final JSON is empty, as requested.
- Existing content checks now validate the rendered current work bullets and
  email rather than asserting text that was changed during content editing.

## Scope

VolleyVision's project page includes a sandboxed live preview of
`https://volley-vision.vercel.app/`, full-app launch links, and feature notes.
The live landing page, video library, and review controls were inspected before
writing the notes. Native desktop (1280px) and phone (361px) browser checks
confirmed the entire landing preview fits its frame without page overflow;
Get Started opened the library inside the iframe while the portfolio route
remained unchanged. The other project pages retain their existing layout.
Build/lint and rendered checks cover the verified URL, launch-link safety, and
showcase isolation to VolleyVision.

The SVG background has been retired and replaced by a Three.js scene. Geometry
checks cover a shared centerline, constant-speed motion, carriage alignment,
finite terrain heights, and camera clearance. Tunnel checks additionally cover
roof clearance, matching terrain/track coordinates, two complete animation loops,
continuous portal crossings, and recycling only while every carriage is hidden.
Desktop and mobile browser review
covered the lighting buttons, motion/pause, modal close, focus restoration, and
the portable renderer. The 22° page framing brings the bridge into the gutters;
the expanded viewer keeps its 44° composition. The 950ms camera transition was
also checked with the train paused; opening/closing preserves its position.
Daylight review caught a cliff obscuring the exit; the final excavated approach
was reviewed with the train entering the tunnel. The full rendering and reference
research is documented in `SCENE.md`.

The music page uses five portrait rows with a larger first artist and a 3×3
track-cover mosaic, plus a single row of three recently played covers. Artist
portraits and spacing are compact, and the music blocks are limited to 420px on
desktop and 300px on phones. Real artwork loaded for all three periods during browser
review. The period controls updated both rankings; layouts at 318px, 361px, and
1440px retained three grid columns without horizontal overflow. Schema/render
checks cover older snapshots without images, invalid artwork values, safe CDN
URLs, and the five-artist/nine-track display limits.

The Spotify/Steam update adds two pages and replaces the Blog/Blogroll navigation
and search entries. API tests use mocked responses; no real account was authorized
or synced without credentials. The provided public profiles are linked. Ten API
tests cover all Spotify periods, account matching, artwork selection, field projection, Steam totals
and ordering, private versus empty data, malformed responses, rotated-token
preservation, and sanitized errors.
Rendered checks cover 18 page/template variants and both new snapshot schemas.
GitHub workflows are opt-in and have not been run or deployed in this session.
Both new pages were reviewed at desktop and mobile widths using temporary
fixtures. The Spotify period controls updated rankings correctly; long titles,
artist names, metric values, and navigation stayed within the viewport. The final
public snapshots contain no test data. YAML syntax and private-file ignore rules
were checked locally. The supplied credentials were subsequently used to refresh
real Spotify and Steam snapshots.

Steam uses 3×1 recent and 3×3 most-played square-cover grids, with playtime
captions. The achievement sync checks at most eight distinct recent/most-played
games and selects six earned achievements by global rarity, with unlock dates.
Mocked API tests verify locked achievements are excluded, overlapping games are
checked once, requests stay bounded, unknown rarity/dates remain null, and failed
achievement endpoints do not discard library stats. Schema/render checks cover
old snapshots, invalid achievement data, safe image hosts, and the grid limits.
The live achievement API initially returned HTTP 403, “Profile is not public”;
the UI accurately showed unavailable data while game covers and playtime loaded.
Desktop and 318px achievement-card layouts were reviewed using an isolated,
clearly labeled fixture page, which was removed afterward. All twelve game covers
loaded in the live page and the cover grids stayed within the viewport.
After the owner made the profile public, all eight achievement requests succeeded.
The final snapshot contains six real earned achievements with six badge images;
these loaded successfully in the mobile page with rarity and unlock-date captions.

The reference's actual styles and font assets were accessible in this session.
The light palette was checked against its CSS; screenshots were reviewed in dark
mode. The reference illustration is replaced by the original 3D scene. The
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
