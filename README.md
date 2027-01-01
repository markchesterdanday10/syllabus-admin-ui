# CICT Syllabus Admin UI

Angular admin panel for submitting, reviewing and approving course syllabi. It is a rebuild of the
earlier React and Firebase app. The Express backend comes later, so development runs on a mock API.

## Run it

```bash
pnpm install
pnpm start
```

Open http://localhost:4200. `pnpm start` also starts the mock API, in the browser and on the server
that renders the pages. Its data is made up and resets when you reload the page.

| Role          | Email                 | Password      |
| ------------- | --------------------- | ------------- |
| Administrator | `admin@example.com`   | `password123` |
| Area chair    | `chair@example.com`   | `password123` |
| Faculty       | `faculty@example.com` | `password123` |

These accounts exist only in the mock.

## Commands

| Command             | What it does                                    |
| ------------------- | ----------------------------------------------- |
| `pnpm start`        | Development server with the mock API            |
| `pnpm build`        | Production build in `dist/`, without the mocks  |
| `pnpm serve:ssr`    | Runs that build, see below                      |
| `pnpm test`         | Unit tests (Vitest)                             |
| `pnpm test:scripts` | Tests of `scripts/`                             |
| `pnpm e2e`          | Browser tests (Playwright), see below           |
| `pnpm lint`         | ESLint, including template accessibility checks |
| `pnpm type-check`   | Type check without building                     |
| `pnpm format`       | Format the code with Prettier                   |
| `pnpm format:check` | Check formatting without changing files         |

To run one folder of unit tests:
`pnpm ng test --watch=false --include='src/app/features/faculty/**/*.spec.ts'`

A push first runs `format:check`, `lint` and `type-check`, and stops when one fails. CI runs the unit
tests and the build on every pull request, and both must pass before it can be merged.

## Production server

A Node server renders the first page of every visit, so static hosting is not enough. `pnpm serve:ssr`
runs it after `pnpm build`. It takes its settings from the environment:

| Setting            | What it is                                                             |
| ------------------ | ---------------------------------------------------------------------- |
| `API_ORIGIN`       | Required. Where this server reaches the API: `http://127.0.0.1:3000`   |
| `NG_ALLOWED_HOSTS` | Required. Host names of the site, with commas. Others are answered 400 |
| `PORT`             | 4000 unless set                                                        |
| `TZ`               | Time zone of the users, such as `Asia/Manila`, for dates and times     |

The browser asks the API at `/api` on the address of the site, so the host has to send `/api` to the
API and everything else to this server.

## Browser tests

Install the test browser once, and again after Playwright is updated:

```bash
pnpm exec playwright install chromium --only-shell
```

`pnpm e2e` then runs the main tasks of each role and scans the pages with axe, on the mock API. It uses
the app on port 4200, or starts it. To run some of the tests, add part of their name:
`pnpm e2e -g "admin: /dashboard"`. Neither a push nor CI runs them.

## Layout

- `src/app/core/`: app-wide models and services
- `src/app/layout/`: the signed-in shell, with sidebar and header
- `src/app/shared/`: reusable components and form helpers, and the constants, types and interfaces
  that several files use
- `src/app/features/`: one lazy-loaded folder per feature
- `src/server.ts`, `src/main.server.ts` and `src/app/app.*.server.ts`: what renders pages on the server
- `src/mocks/`: the mock API, development only
- `src/tailwind.css`: Tailwind and the spartan theme, with all colors
- `src/fonts.css`: the self-hosted font
- `libs/ui/`: spartan components, copied here by its CLI
- `src/environments/`: settings per build
- `e2e/`: browser tests
- `scripts/`: what writes `CHANGELOG.md` after a merge
- `docs/openapi.yaml`: the API contract that the mock follows and the backend will implement
- `public-dev/`: files served in development only

File upload, download and avatars are not built yet.
