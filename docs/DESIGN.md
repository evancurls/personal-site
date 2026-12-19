# Design notes

Reference: https://benjamincongdon.me/ (inspected December 18, 2026).

The reference homepage and blog were inspected in a browser, including their
rendered styles, stylesheet rules, font assets, and desktop screenshots.

## Typography and colors

Merriweather v33 is bundled locally in `public/fonts/`, in normal and italic
variable fonts (weights 300–900). These are the same Latin font files served by
the reference. The SIL Open Font License is included in `public/fonts/OFL.txt`.
Font source: https://benjamincongdon.me/fonts/merriweather/v33/
License source: https://github.com/google/fonts/blob/main/ofl/merriweather/OFL.txt

The reference palette is reproduced in `src/index.css`:

| Role | Light | Dark |
| --- | --- | --- |
| Paper | #f6f4ef | #101112 |
| Headings and links | #2a2520 | #e6e4df |
| Body text | #423e39 | #c9c7c1 |
| Muted labels | #6f6e6b | #8b8a86 |
| Olive accent | #6b7a3a | #93a35a |
| Gutter backdrop | #8e9db1 | #0e131c |

The theme follows the operating system, like the reference. Body text is 16px
with 1.72 line height, reducing to 14px on phones. The homepage name is 38px,
with the first name at weight 500 and surname at weight 400.

## Layout

The reference's 880px wrapper has 24px inner padding, producing an 832px content
area. Our 912px paper panel with 40px padding reproduces the same content edges.
Desktop homepage rows use 150px labels and a 36px gap; the intro is inset by that
same amount. Section rules, 28px row padding, square portrait frame, dotted
featured leaders, italic dates, and four-column secondary links follow the
reference. The label width reduces at 1100px, sections stack at 768px, and the
portrait and name center at 540px. Inner pages share the theme and use a compact
masthead, 32px page headings, and a reading measure up to 680px.

Your existing content, routes, resume, placeholders, and templates are preserved.
The reference author's portrait, text, branding, and illustrated scenery are
not bundled. The side gutters now show an original Three.js alpine railway
scene with a shared perspective camera, shadows, fog, and film grain. See
`SCENE.md` for rendering research, references, and editable source locations.

## Verification

The local production site was viewed at desktop and phone widths, with overflow
checks at 390px, 769px, 1024px, and 1280px. The loaded Merriweather font, dark
palette, homepage name position, and section geometry were checked in-browser.
Project and experience navigation, search filtering, empty results, Escape,
and Ctrl+/ were exercised. The browser used dark mode; the light palette was
verified against reference stylesheet declarations rather than a light-mode
screenshot. See `VALIDATION.md` for build and content checks.
