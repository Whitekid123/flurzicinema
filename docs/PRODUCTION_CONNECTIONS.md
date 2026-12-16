# Flurzi Cinema production connections

This update supersedes the adapter status in the [frontend handoff](FRONTEND_PRODUCTION_HANDOFF.md). The user interface and client connections are implemented. The provider must still operate the services, enforce authorization and supply approved content. No service origin, secret, media rights or provider account is included in this repository.

## Core API

Set NEXT_PUBLIC_API_URL to the approved HTTPS base, including any version prefix, then rebuild. The seven services in lib/api/http-services.ts follow [the API contracts](BACKEND_API_CONTRACTS.md). Leave this blank when the service is unavailable. Use a separate server-only FLURZI_CATALOG_API_URL and optional FLURZI_CATALOG_API_TOKEN for the [public catalog](CATALOG_INTEGRATION.md). Public browsing and browser-only saved titles work independently of the private API.

The client uses credentialed requests, disabled caching, no redirects, a 20-second timeout and JSON. Public URL settings cannot contain credentials, fragments or query strings. Never put a secret in any NEXT_PUBLIC_ variable. The backend must issue Secure, HttpOnly, SameSite cookies. Prefer a same-site API. For cross-origin requests, allow only the intended web origins, allow credentials and handle OPTIONS for JSON and X-Requested-With. Verify Origin and enforce CSRF protection on every mutation. Reject simple cross-site requests, enforce rate limits, and make writes idempotent. The client never retries a timed-out mutation.

- Return JSON for reads and confirmed object writes. Use HTTP 204 for successful actions with no body. Send safe error codes in JSON. Return 401 UNAUTHENTICATED for no active session and SESSION_EXPIRED for expiry. Registration can return 202 for pending verification.
- Auth results require matching user and account IDs in the session, an expiry, boolean verification flags and isMock false. The optional selectedProfile on GET /auth/session must be a full server-authorized ViewerProfile for this account, or null to clear selection. Omit it to require fresh selection on reload. Confirm PIN, parental and restoration policy before supplying it.
- Profile PIN verification accepts a JSON pin and returns an ok boolean. The backend must enforce its grant on selection. Watchlist reads use profileId and return WatchlistItem arrays. POST sends titleId in the body with profileId in the query. DELETE uses the title ID path and profileId query.
- Session, title and viewer IDs never grant playback by themselves. Reauthorize every title, episode, profile, region and subscription. Return exact authorized playback identity, source and expiry. Progress and completion writes include playbackSessionId. The UI keeps purchases disabled pending an approved provider flow.

## Optional bindings to confirm with the backend team

These are configurable client conventions for operations without agreed HTTP paths. Leave the corresponding variables blank until the provider accepts the binding. They require the core service and do not enable preview data.

| Public setting after NEXT_PUBLIC_FLURZI_ | Client behavior |
| --- | --- |
| DISPLAY_NAME_URL | PATCH a trimmed displayName and return the same account with the new name. |
| PLANNING_URL | GET DataPlanningMetadata with profileId, titleId and optional episodeId. |
| LENS_URL | GET StoryLensContext with the same identity. Supply reviewed records, attribution and expiry. |
| MATCH_URL | POST the StoryMatchService operation, profileId and input. Return the typed result. Local participant methods are absent. |
| ROOMS_URL | POST the RoomService operation, profileId and input. Return the typed result, including the measured clock offset on snapshots. |
| ROOM_EVENTS_URL | Credentialed server-sent events with id and profileId query parameters. Both Room URLs must be set. |

The two operation gateways receive JSON objects such as `{"operation":"vote","profileId":"p","input":{"id":"s","participantId":"v","candidateId":"c","revision":4}}`. Input property names are in lib/api/experience-http.ts. Authorize the active viewer independently, validate revisions and invitation expiry, and enforce retention. The room stream sends an initial snapshot within 20 seconds followed by increasing snapshot revisions and scoped reaction events. Disconnects require fresh authorization and state. Never send playback URLs to other participants. See [Rooms](CINEMA_ROOMS_BACKEND_CONTRACTS.md), [StoryMatch](STORYMATCH_BACKEND_CONTRACTS.md), [StoryLens](STORYLENS_BACKEND_CONTRACTS.md) and [DataSense](DATASENSE_BACKEND_CONTRACTS.md).

## Launch checks

Run npm run typecheck, npm run lint, npm run test:unit and npm run build. Run node scripts/readiness-release-audit.mjs and node scripts/readiness-browser-qa.mjs against the unconfigured release baseline. Set CHROME_PATH for a system Chromium binary. Use a separate build directory for explicitly labelled preview builds. Never promote a preview build to production.

Verify the connected release on staging with real test accounts, expired cookies, denied cross-profile requests, account updates, PINs, email links, devices, persistent lists and billing records. Test licensed playback, caption and quality capabilities, source expiry, real bandwidth attribution, remote participants, invitation revocation, mobile keyboards and native fullscreen on physical devices.

## Outstanding product and operations work

Support delivery, checkout and prices, final policies, additional security operations, approved artwork and programs, rights and editorial records require provider or business inputs. Scheduled premiere registration and Creator Lounges remain [unconfirmed scope](PHASE_2F5_BACKEND_CONTRACTS.md). Existing premiere markers are local. A live website alone does not establish readiness to charge or stream.
