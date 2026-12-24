# Frontend redesign

A ground-up rebuild of the Book My Train web app, aimed at real travellers:
fewest possible steps from "where do I want to go" to "I have a ticket".

## Principles

1. **One job per screen.** Every page answers one question for the traveller.
2. **The happy path is obvious.** Search → pick a train & class → passengers → pay → ticket.
3. **No decoration that costs attention.** If a traveller would not miss it, it is gone.
4. **Server state lives in React Query, UI state in Zustand.** No hand-rolled caching.
5. **Trust the backend.** Roles, prices, availability and status come from the API — never
   hard-coded in the client.
6. **Accessible by default.** Keyboard reachable, visible focus, labelled controls,
   reduced-motion respected.

## What was removed (and why)

| Removed | Reason |
|---|---|
| E-catering, hotels, cabs, "services" pages | Not backed by any service; distracts from booking |
| Support chatbot, "AI prediction" | Fake data, no backend |
| Train horn audio, animated train track, PWA install popup | Noise; slows first paint |
| Admin traffic / audit screens | Fake data |
| Standalone refunds page | Refund status belongs on the trip itself |
| Duplicate routes (`/register`, `/signup`, `/my-bookings`, …) | One URL per screen |
| Hard-coded admin e-mail in the client | Role comes from the API (`user.role`) |
| axios | A 150-line `fetch` client does the same (token refresh, timeouts, error mapping) |

## Architecture

```
src/
  app/          providers, router, route guards, layouts
  components/
    ui/         design-system primitives (Button, Input, Card, …)
    layout/     header, footer, page shells
  features/
    auth/       api, store, hooks, pages, components
    …           one folder per domain, added phase by phase
  lib/          http client, query client, theme, helpers
  styles/       tailwind entry + design tokens (CSS variables, light & dark)
  test/         Vitest setup and render helpers
e2e/            Playwright specs + mock API (mock-api.cjs)
```

Each feature owns its API calls, hooks and screens, mirroring the backend's
service boundaries (user, search, inventory, booking, payment, admin).

## Backend changes made for the redesign

| Service | Change | Why |
|---|---|---|
| inventory-service | `GET /schedules/:id/availability` now returns `fare` (lowest seat price) per class | Results can show "from ₹…" without the authenticated, heavy seats endpoint |
| booking-service | `GET /bookings?all=true` lists everyone's bookings only for admins | **Security:** any signed-in user could read all bookings; admins also saw everyone's trips as their own |
| booking-service | Bookings (single and list) include `from` / `to` `{ name, code }` | Trips and tickets show the route on any device |
| booking-service | Public `GET /pnr/:pnr` no longer returns passenger names, booking ID or amount | **Privacy:** anyone with a PNR could see who is travelling |
| user-service | `PUT /user/profile` ignores `email` | **Security:** e-mail could be changed without verification, and the admin role is derived from the e-mail |
| api-gateway | `/admin/system-health` and `/gateway/circuit-breakers` require the admin role | **Security:** both were public and expose internal service addresses and topology |

## Known follow-ups

- Booking: seats are auto-allocated on the client (one coach for the group, berth preferences,
  lower berths for 60+) and sent as `seatIds`. A server-side `POST /bookings/quote` that allocates
  and prices would keep this logic in one place and close the gap between plan and hold.
- Station names now come from booking-service; departure/arrival times still come from a local
  snapshot taken at booking time. Storing times on the booking would show them on any device.
- Changing e-mail needs a verified flow (OTP to the new address) before it can be offered.
- The Razorpay order is only returned on create, so "Complete payment" works in the same browser
  only. A `GET /bookings/:id/payment-order` endpoint would let any device resume payment.
- Search results load availability with one request per train (only for cards on screen).
  A batch endpoint (`POST /availability` with many schedule IDs) would cut this to one call.
- Admin: admin-service has no update/delete for stations or trains, and no way to edit a route
  once saved, so the console only creates them. A wrong route means a new train today.
- Admin: `GET /schedules` is not paginated; the console asks for one day at a time to stay small.
- Admin: system health only really checks the Node services and Elasticsearch. PostgreSQL, Redis
  and Kafka are reported "Healthy" by a hard-coded value, so the console leaves them out.

## Phases

| Phase | Scope | Status |
|---|---|---|
| 1. Foundation & accounts | Tooling, design tokens, UI kit, app shell, routing, HTTP layer, sign in, sign up with e-mail OTP, Google sign-in, password reset, 404 / error pages | ✅ Done |
| 2. Find a train | Home with search, station autocomplete, results with date strip, filters, sorting, class & fare availability | ✅ Done |
| 3. Book | Passengers with auto seat allocation, live fare, Razorpay payment, live status, ticket & resume-payment | ✅ Done |
| 4. Manage trips | My trips (upcoming / past), trip detail & e-ticket, cancellation with refund preview, public PNR status, profile & security | ✅ Done |
| 5. Admin console | Overview, all bookings, schedules (add / cancel a run), trains (3-step add wizard, route editor), stations, system health (admin role only) | ✅ Done |
| 6. Hardening | Lint, accessibility audit, performance budget, SEO, dark mode, tests (Vitest + Playwright) | ✅ Done |

## Working on the frontend

| Command | What it does |
|---|---|
| `npm run dev` | App on http://localhost:3000, `/api` proxied to the gateway on :4000 |
| `node e2e/mock-api.cjs` | Offline mock of the gateway on :4000 (sign in as `asha@example.com` / `Secret123`, an admin) |
| `npm run lint` | ESLint: React, hooks and `jsx-a11y` rules. Must be clean. |
| `npm test` | Vitest unit and component tests (jsdom) |
| `npm run test:e2e` | Playwright: starts its own mock API (:4100) and app (:3100). Set `PW_CHANNEL=msedge` or `chrome` to use an installed browser, or run `npx playwright install chromium` once. |
| `npm run build` | Production build into `dist/` |

## Quality bar (Phase 6)

**Accessibility.** WCAG 2.2 AA. `e2e/a11y.spec.js` runs axe on every screen in both themes on
desktop and phone, and fails on any violation; it also fails if a page scrolls sideways. Beyond
what axe sees: route changes move focus to the page and announce its title, menus and dialogs
trap and return focus, form errors focus the first invalid field, and icon-only controls have
names that match their visible text.

**Performance.** First load is about 135 kB gzipped (was 195 kB): React + router 69 kB, app
45 kB, React Query 13 kB, CSS 10 kB. Animation features (47 kB) load after first paint through
`LazyMotion`; forms use `zod/mini`; every page is its own chunk and the next likely page is
prefetched when the browser is idle (not on Save-Data).

**SEO.** Each page sets its title and description. Home, PNR status, sign in and sign up are
indexable with a canonical URL; personal and admin pages are `noindex` and disallowed in
`robots.txt`. A `sitemap.xml` needs the production domain, so it is not generated yet.

**Dark mode.** System / light / dark switch in the footer, saved per device and applied before
first paint, so there is no flash. Colours are CSS variables: in dark mode tints become deep tints
and text shades become light, while solid fills stay the same, so white text on buttons keeps its
contrast. Printed tickets always use the light theme.

**Tests.** 62 unit and component tests: seat allocation, journey times across midnight, trip
grouping, the train seat-plan builder, route validation, form schemas, the HTTP client (single
token refresh for parallel requests, sign-out on a revoked refresh token, cancellation) and
components (PNR page, theme switch). 34 end-to-end tests on desktop and 29 on a phone: search →
book → pay (Razorpay stubbed) → confirmed ticket, form validation, sign-in redirect, PNR lookup,
the admin console, and the accessibility scans above.
