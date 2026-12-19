# Editing your site

The site is React + TypeScript. Text is kept in small content files, and three
shared templates handle the layout. You do not need to edit the layout to add a
post, project, or personal page.

## Start here

```sh
npm ci
npm run dev
```

Requires Node.js 22.12+ (Node 24 recommended). Open the URL printed by Vite.

To use the already-built site, serve `dist/` with any static web server, or run
`npm run preview:portable`. The reading page needs HTTP to load its JSON file.
There are no external font, script, or image requests.
The resume is bundled at `public/resume.pdf` and copied into the build.

## Where to change things

| What | File |
| --- | --- |
| Name, tagline, photo, email, social links, PDF path | `src/content/profile.ts` |
| All four jobs, education, publications, skills | `src/content/profile.ts` |
| Projects and the homepage featured list | `src/content/projects.ts` |
| Archived writing | `src/content/writing.ts` |
| Spotify and Steam account setup and refresh | `docs/STATS.md` |
| Spotify and Steam public snapshots | `public/stats/spotify.json`, `public/stats/steam.json` |
| Books (name, author, reading year/status) | `public/books.json` |
| Reading page title and introduction | `src/content/books.ts` |
| Reading page layout | `src/pages/Reading.tsx` |
| Interests, tools, additional personal pages | `src/content/pages.ts` |
| Copyable article, project, and personal-page objects | `src/templates/examples.ts` |
| Article layout | `src/templates/ArticleTemplate.tsx` |
| Project layout | `src/templates/ProjectTemplate.tsx` |
| Personal-page layout | `src/templates/SimplePageTemplate.tsx` |
| Homepage wording and section order | `src/pages/LandingPage.tsx` |
| Font, colors, base sizes, content width | `src/index.css` |
| Spacing, navigation, mobile layout, search dialog | `src/App.css` |
| Layered landscape, lighting studies, moving train | `docs/SCENE.md`, `src/scene/` |
| Browser title, description, favicon | `index.html`, `public/favicon.svg` |

Open `#/templates` on the site to see all three rendered examples.

## Archived writing

Spotify and Steam now replace Blog and Blogroll. Their setup is documented in
`docs/STATS.md`. Old writing remains at `#/writing` and its existing detail URLs,
so you can keep or reuse the article templates without losing content.

To add a post to the archived writing index:

1. Copy `articleExample` from `src/templates/examples.ts` into the `articles`
   array in `src/content/writing.ts`.
2. Choose a unique URL-safe `slug`, for example `learning-swiftui`.
3. Edit the title, description, and sections. A section can have `paragraphs`,
   `bullets`, or both. Plain text is automatically escaped; do not put HTML in it.
4. Keep `placeholder: true` until the content is yours. When ready, change it to
   `false` and optionally set `date: '2026-12-18'` using the actual publication date.
5. The post appears in the archived writing index, with a working route at
   `#/blog/learning-swiftui`. No route registration is required.

The blog introduction is currently labeled as a placeholder. When you have
replaced it and the sample posts, update the `blog` object in `writing.ts`.
Use `articles = []` if you want the index to show its empty state.

## Add a project

Copy `projectExample` into the `projects` array in `src/content/projects.ts`.
Fill in the fields and keep any unsupported claims labeled as placeholders.
The project automatically appears on the projects index, homepage featured list,
and in search. Its route is `#/projects/your-slug`.

Add verified source or demo links with:

```ts
links: [
  { label: 'Source code', url: 'https://github.com/your-account/your-repo' },
],
```

VolleyVision links to the verified live app at `https://volley-vision.vercel.app/`.
Its optional `showcase` field adds a framed interactive preview and feature notes
above the contributions. Add the same structure to another project when it has
a live app you want to show:

```ts
showcase: {
  url: 'https://volley-vision.vercel.app/',
  description: 'A brief introduction to what visitors can explore.',
  features: [
    { title: 'Video library', description: 'A short explanation of the feature.' },
  ],
},
```

The app must permit embedding in an iframe. The preview uses a 1280×800 desktop
viewport scaled to the available width; the full-app links remain available on
phones. It loads lazily, has a descriptive title, and runs in a sandbox that
allows its scripts, same-origin storage, forms, and media presentation. It cannot
navigate the portfolio's top-level page. No showcase appears unless configured.

## Add or update books

Edit `public/books.json`. Each book has exactly three fields:

```json
[
  {
    "bookName": "The book you are reading",
    "bookAuthor": "Author name",
    "yearReading": "currently reading"
  },
  {
    "bookName": "A book you want to read",
    "bookAuthor": "Author name",
    "yearReading": "to read"
  },
  {
    "bookName": "A book you finished",
    "bookAuthor": "Another author",
    "yearReading": 2026
  }
]
```

Use `"currently reading"` for the first section and `"to read"` for the queue
below it. Use a four-digit year (a number or quoted string) for finished books.
Status values ignore capitalization and surrounding spaces. Years appear newest first;
books within each section keep their order in the JSON. Author names appear in
muted italics, aligned to the right, with dotted leaders between title and author.

Use double quotes and commas between entries; JSON does not allow comments or
trailing commas. Keep the file as `[]` for an empty list. `npm run verify` checks
the JSON format and reading-year values.

The page fetches the JSON when opened, so saving the file and refreshing the
reading page is enough in development. Build normally for deployment: the file
is copied to `dist/books.json`. You can also edit that deployed file directly and
refresh without rebuilding JavaScript. Keep `public/books.json` in sync before
the next build, which replaces `dist/`. Since the page fetches JSON, serve the
site over HTTP using either preview command rather than opening it from disk.
The existing `#/reading` route works, and `#/books` is an alias.

## Add a personal page

Copy `pageExample` into the `simplePages` array in `src/content/pages.ts`.
Choose a unique slug, fill in the sections, and set the placeholder flag as
appropriate. The route `#/your-slug` and search entry are automatic.
Add a link to the homepage’s “Other Stuff” navigation in
`src/pages/LandingPage.tsx` if you want it featured there.

For links inside rich prose or images, edit the corresponding TSX template or
create a dedicated TSX page. The simple content format deliberately keeps
paragraphs as plain text.

## Add your photo

Put `profile.jpg` into `public/`, then change these fields in `profile.ts`:

```ts
photo: './profile.jpg',
photoAlt: 'Portrait of Evan Inrig',
```

The square frame currently says “Photo placeholder”; replace it with your photo.

## Theme

The page width, font, and colors are at the top of `src/index.css`.
The site bundles the reference's Merriweather normal and italic variable fonts
under `public/fonts/`, along with their SIL Open Font License. The theme follows
your operating system's light/dark preference. Change `--page-width` to adjust
the outer wrapper; `--label-width` and `--label-gap` control homepage sections.

See `docs/DESIGN.md` for the reference and the limits of visual verification.

## Build and preview

```sh
npm run typecheck
npm run lint
npm run build
npm run verify
npm run preview
```

`npm run build` is the normal Vite production build. Upload the contents of
`dist/` to your static host. The Vite base is relative, and hash routes work under
a subdirectory (including GitHub Pages) without server rewrite rules.

The standard Vite build was verified in this workspace and produced the included
`dist/`. A separate portable production build is available for environments
where Vite's native platform dependencies cannot run:

```sh
npm run build:portable
npm run preview:portable
```

The fallback uses the same TypeScript/React source and installed production React
modules; it needs no native bundler binary. It type-checks first and bundles all
assets locally. It is intentionally unminified and does not provide Vite’s hot
reload, asset transforms, or code splitting. Use the standard Vite workflow on
your computer after a clean `npm ci`. Do not reuse the archive’s `node_modules`
across operating systems.

The preview server defaults to port 4173; set `PORT` to change it.

See `docs/VALIDATION.md` for completed checks and environment limits.
