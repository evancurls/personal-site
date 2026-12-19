# Spotify and Steam stats

The Spotify and Steam pages replace Blog and Blogroll in navigation and search.
They use the same Merriweather typography, paper colors, label column, dotted
leaders, and mobile layout as the reading page.

The supplied profiles are already linked:

- Spotify: https://open.spotify.com/user/3o1van1xmw0mivf27zyvvotnz
- Steam: https://steamcommunity.com/profiles/76561198190027659/

The pages start with honest, unconnected states. No sample stats are presented as
your activity. Public profile links alone do not grant access to Spotify listening
history or a Steam Web API key; complete the private setup below to populate them.

## How updates work

`npm run stats:sync` fetches account data using credentials held outside the
website, then writes only the display fields to `public/stats/spotify.json` and
`public/stats/steam.json`. The browser reads those files. Both GitHub Pages and
Vercel can serve them without an API server. Visitors never sign in.

The page shows its last successful sync time. These are snapshots, not live
playback indicators. Refreshing the page reloads the latest deployed snapshot;
it does not query Spotify or Steam. Failed requests preserve the previous file.
You can connect either service independently.

Spotify shows top artists and tracks for approximately 4 weeks, 6 months, and the
past year, plus the latest 10 available tracks. Rankings are Spotify affinity,
not exact play counts. The API does not provide a lifetime listening-minutes
total here, so the site does not invent one. See [Spotify top items](https://developer.spotify.com/documentation/web-api/reference/get-users-top-artists-and-tracks)
and [recent history](https://developer.spotify.com/documentation/web-api/reference/get-recently-played).

Steam shows level, games owned/played, total recorded library hours, past-two-week
hours, recently played games, and the ten most-played games. Private or unavailable
game details stay unknown (—), rather than showing zero. Totals cover the games
returned by Steam, including played free games. See the [Steam player API](https://partner.steamgames.com/doc/webapi/IPlayerService?l=english).

## Connect locally

1. Copy the template:

   ```sh
   cp .env.stats.example .env.stats.local
   ```

2. Edit `.env.stats.local` on your computer. The account IDs are filled in. The
   credentials and `.spotify-token.local.json` are gitignored. Never put these
   values in `public/`, `src/`, `VITE_*`, or a chat message.

### Spotify

1. Create your own app in the [Spotify developer dashboard](https://developer.spotify.com/dashboard).
   Follow the current developer-access requirements shown there; Spotify's
   Development Mode requires the app owner to have Premium and limits authorized
   users. See [Spotify's access update](https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security).
2. Register this exact redirect URI: `http://127.0.0.1:8888/callback`.
3. Add `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` to `.env.stats.local`.
4. Run:

   ```sh
   npm run stats:connect:spotify
   ```

5. Open the printed Spotify URL and authorize your supplied account. The local
   helper requests only `user-top-read` and `user-read-recently-played`. It checks
   OAuth state, exchanges the code locally, and saves the refresh token privately
   with owner-only file permissions. It stops after the callback or five minutes.
6. Run `npm run stats:sync -- spotify`. The sync checks the authorized account
   against `SPOTIFY_USER_ID` before publishing any listening stats.

### Steam

1. Obtain your own [Steam Web API key](https://steamcommunity.com/dev/apikey).
2. Add it as `STEAM_API_KEY` in `.env.stats.local`. Your SteamID64 is already set.
3. To show library/playtime, your Steam profile's Game details must be visible to
   the key. The site leaves private data unavailable; it does not change privacy
   settings for you.
4. Run `npm run stats:sync -- steam`.

### Preview

```sh
npm run stats:sync
npm run dev
```

Visit `#/spotify` and `#/steam`. With the development server, refresh after a
sync. For production preview, run `npm run build` and `npm run preview`; building
copies the JSON snapshots into `dist/stats/`.

## Automatic updates on either host

The included refresh workflow is inactive until the repository Actions variable
`STATS_ENABLED` is set to `true`. When enabled, it runs every six hours or via
the Actions “Run workflow” button. GitHub may delay scheduled runs.

1. Store the following in GitHub repository **Actions secrets**:
   `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`, and/or
   `STEAM_API_KEY`. To set the Spotify refresh-token secret, copy the
   `refreshToken` value from your local `.spotify-token.local.json` directly into
   GitHub's secret field; do not commit the file or print it in logs.
2. Set `STATS_ENABLED=true`. The IDs in `.github/workflows/refresh-stats.yml`
   match the supplied accounts. If the repo restricts workflow pushes, allow
   this workflow to update the two public snapshot files or refresh manually.
3. The workflow commits only the public snapshots to the default branch. This
   publishes the displayed account activity in repository history. No tokens,
   account email, location, or private profile fields are included.
4. If Spotify rotates a refresh token in CI, reconnect locally and replace the
   GitHub secret before the next run. The workflow does not publish private
   token files as artifacts.

### GitHub Pages

Choose GitHub Actions as the Pages publishing source in repository settings and
set the Actions variable `SITE_HOST=github-pages`. The included Pages workflow
builds `dist/` on default-branch pushes, manual runs, and successful stats refresh
runs, then deploys with the official Pages actions. The `workflow_run` trigger
also handles refresh commits made with `GITHUB_TOKEN`, which do not trigger
ordinary push workflows. See [GitHub's workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

### Vercel

Import the GitHub repository into Vercel with build command `npm run build` and
output directory `dist`. Keep `SITE_HOST` unset so the Pages deployment stays
disabled. Use the same GitHub refresh workflow; its snapshot commits become
source updates for Vercel's Git integration. Confirm that the integration deploys
automated commits for your repository and plan. The Spotify/Steam credentials
are only needed in GitHub Actions, not in the browser or Vercel build.

No deployment or account authorization has been performed by adding these files.

## Files and checks

| Purpose | File |
| --- | --- |
| Spotify page | `src/pages/Spotify.tsx` |
| Steam page | `src/pages/Steam.tsx` |
| Profile URLs, data types, link validation | `src/content/activity.ts` |
| Shared rows and layout | `src/components/Activity.tsx`, `src/App.css` |
| API requests and public-field projections | `scripts/stats-api.mjs` |
| Private local environment and token storage | `scripts/stats-env.mjs` |
| Sync command | `scripts/sync-stats.mjs` |
| Optional scheduled refresh | `.github/workflows/refresh-stats.yml` |
| Optional GitHub Pages deployment | `.github/workflows/deploy-pages.yml` |

Run `npm run stats:test` for mocked API tests and `npm run verify` after a build
for rendered-page and snapshot checks. The old article sources remain available
at `#/writing` and their existing detail URLs; `#/blog` and `#/blogroll` display
the replacement Spotify and Steam pages for old bookmarks.
