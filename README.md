# Flurzi Cinema

[Open Flurzi Cinema](https://flurzicinema.vercel.app/) to discover films and series without signing in. The homepage rotates through the first five movies on TMDB’s weekly chart every seven seconds. Choosing a thumbnail pauses rotation. Reduced-motion users can start it manually.

| Page | What you can do |
| --- | --- |
| `/` and `/movies` | Browse weekly trends and films in theaters |
| `/series` | Find weekly TV trends and shows on the air |
| `/premieres` | See upcoming theatrical releases |
| `/explore` | Search, filter, open details and manage a watchlist |
| `/catalogue` | Search the curated movie guide |
| `/cinema-reel` | Explore movies and series through an interactive gallery |

For an isolated sign-in walkthrough, set `NEXT_PUBLIC_ENABLE_TEST_LOGIN=1` before building and leave `NEXT_PUBLIC_API_URL` unset. Choose **Sign in**, **Sign in with test credentials** and **Demo profile**. The profile opens the original signed-in app at `/browse` or resumes a requested internal route. Open the sidebar or the mobile menu to reach Discover, Spotlight, Movies, Series, My Cinema, Cinema Junior, Rooms, StoryMatch, account settings, Coins and Premium. The profile menu supports switching profiles and signing out.

The test viewer reads the public TMDB feed from `/api/catalogue/viewer`. Profiles, preferences and separate watchlists stay in the current tab. Rooms and StoryMatch work on one device until refresh. Personal credentials, cross-device accounts, remote invitations, secure parental controls, payments, rewards and licensed playback require live services. The test viewer grants no access to protected services. Set the flag to 0 before final launch.

The browser stores guest title IDs in `flurzi-watchlist`. The watchlist shows saved titles in the current catalog. Accounts, purchases and playback require separate services. TMDB provides metadata and images. Confirm commercial rights before launch.

## Run locally

Use Node.js 24 and npm. Create an ignored `.env.local` containing `TMDB_READ_ACCESS_TOKEN` with your TMDB API Read Access Token. Keep this server-side secret out of public environment variables. Run the following commands and open http://127.0.0.1:3000.

```sh
npm ci
npm run dev
```

When the token is absent, the curated guide can still display its saved TMDB records. Live rankings require the token. For deployment set the server token before building and keep `NEXT_PUBLIC_USE_MOCKS=0` and `NEXT_PUBLIC_FLURZI_CHANNEL=release`. Redeploy after rotating credentials.

## Verify

```sh
npm run typecheck
npm run lint
npm run test:unit
npm run build
npm start
```

With the server running, use a second terminal to run `npx playwright install chromium` and `TMDB_E2E=1 npm run test:e2e`. Set `CHROME_PATH` to use an existing Chromium executable.

## Integration

The server revalidates weekly and theatrical feeds hourly. The guide refreshes selected movies from TMDB and retains their last bundled metadata when a request fails. Android clients can use `GET /api/catalogue` for the curated list and `GET /api/catalogue/discovery` for ranked movie shelves.

An optional approved backend can supply Explore, Cinema Reel and detail pages via `FLURZI_CATALOG_API_URL` and a private `FLURZI_CATALOG_API_TOKEN`. See [catalog integration](docs/CATALOG_INTEGRATION.md).

This product uses the TMDB API but is not endorsed or certified by TMDB.
