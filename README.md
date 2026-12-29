# CICT Syllabus Admin UI

Angular admin panel for submitting, reviewing and approving course syllabi. It is a rebuild of the
earlier React and Firebase app. The Express backend comes later, so development runs on a mock API.

## Run it

```bash
pnpm install
pnpm start
```

Open http://localhost:4200. `pnpm start` also starts the mock API in the browser. Its data is made
up and resets when you reload the page.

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
| `pnpm test`         | Unit tests (Vitest)                             |
| `pnpm lint`         | ESLint, including template accessibility checks |
| `pnpm type-check`   | Type check without building                     |
| `pnpm format`       | Format `src/` with Prettier                     |
| `pnpm format:check` | Check formatting without changing files         |

## Layout

- `src/app/core/`: app-wide models and services
- `src/app/layout/`: the signed-in shell, with sidebar and header
- `src/app/shared/`: reusable components and form helpers
- `src/app/features/`: one lazy-loaded folder per feature
- `src/mocks/`: the mock API, development only
- `src/styles/`: Material theme and design tokens
- `src/environments/`: settings per build
- `docs/openapi.yaml`: the API contract that the mock follows and the backend will implement
- `public-dev/`: files served in development only

File upload, download and avatars are not built yet.
